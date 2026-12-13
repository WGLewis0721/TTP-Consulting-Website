import { readFileSync, lstatSync, realpathSync } from 'node:fs';
import { resolve, relative, sep } from 'node:path';
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

const fail = (message) => { throw new Error(message); };
const exactKeys = (value, keys, name) => {
  if (!value || typeof value !== 'object' || Array.isArray(value) || JSON.stringify(Object.keys(value).sort()) !== JSON.stringify([...keys].sort())) fail(`${name}: unexpected/missing fields`);
};
function safeText(value, name, optional=false) {
  if (typeof value !== 'string' || (!optional && !value.trim()) || value.length > 6000 || /[<>\u0000-\u0008\u000b\u000c\u000e-\u001f]/u.test(value)) fail(`${name}: invalid plain text`);
}
function fileInside(root, name) {
  const full = resolve(root, name);
  const rel = relative(root, full);
  if (rel.startsWith('..') || rel.startsWith(sep) || lstatSync(full).isSymbolicLink() || !lstatSync(full).isFile() || relative(realpathSync(root), realpathSync(full)).startsWith('..')) fail(`unsafe file: ${name}`);
  return full;
}
function imagePath(value, root, policy, refs) {
  if (typeof value !== 'string' || !(policy.baselineImages.includes(value) || (value.startsWith(policy.imagePrefix) && /^[a-z0-9][a-z0-9_-]*\.(png|jpe?g|webp)$/u.test(value.slice(policy.imagePrefix.length))))) fail(`invalid local image reference: ${value}`);
  const file = `public${value}`;
  const full = fileInside(root, file);
  const bytes = readFileSync(full);
  if (bytes.length > policy.maxImageBytes || bytes.length < 16) fail(`invalid image size: ${file}`);
  const ext = value.split('.').at(-1);
  const valid = ext === 'png' ? bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])) : ext === 'webp' ? bytes.toString('ascii',0,4) === 'RIFF' && bytes.toString('ascii',8,12) === 'WEBP' : bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  if (!valid) fail(`image signature mismatch: ${file}`);
  refs.add(file);
}
export function validate(root, policy, changes = null) {
  root = resolve(root); const refs = new Set();
  for (const [path, fields] of Object.entries(policy.files)) {
    const data = JSON.parse(readFileSync(fileInside(root,path),'utf8'));
    exactKeys(data, Object.keys(fields), path);
    for (const [key,type] of Object.entries(fields)) {
      const value=data[key], name=`${path}:${key}`;
      if (type === 'image') imagePath(value,root,policy,refs);
      else if(type === 'imageRecord') { exactKeys(value,['src','width','height','alt'],name); imagePath(value.src,root,policy,refs); safeText(value.alt,name+':alt'); for(const d of ['width','height']) if(!Number.isInteger(value[d])||value[d]<1||value[d]>8000) fail(`${name}: invalid image dimensions`); }
      else if(type.startsWith('textPairs:')) { const count=Number(type.split(':')[1]); if(!Array.isArray(value)||value.length!==count) fail(`${name}: incorrect number of entries`); value.forEach((v,i)=>{exactKeys(v,['title','description'],`${name}[${i}]`);safeText(v.title,name);safeText(v.description,name);}); }
      else if(type === 'phone') { safeText(value,name,true); if(value && !/^\+?[0-9(). -]{7,24}$/u.test(value)) fail(`${name}: invalid phone`); }
      else if (type === 'text') safeText(value,name);
      else if (type === 'optionalText') safeText(value,name,true);
      else if (type === 'email') { safeText(value,name,true); if(value && !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/u.test(value)) fail(`${name}: invalid email`); }
      else if (type === 'textList') { if(!Array.isArray(value)||!value.length||value.length>20) fail(`${name}: invalid paragraphs`); value.forEach((v,i)=>safeText(v,`${name}[${i}]`)); }
      else if(type === 'serviceDescriptions') { exactKeys(value,policy.serviceIds,name); for(const [id,text] of Object.entries(value)) safeText(text,`${name}:${id}`); }
      else fail(`unknown policy type: ${type}`);
    }
  }
  if (changes !== null) for(const change of changes) {
    const {status,path}=change;
    if (!['A','M'].includes(status)) fail(`client changes may not delete, rename or change file types: ${path}`);
    if (!Object.hasOwn(policy.files,path) && !(path.startsWith('public'+policy.imagePrefix) && refs.has(path))) fail(`protected or unreferenced path changed: ${path}`);
    fileInside(root,path);
  }
  return {files:Object.keys(policy.files).length, referencedImages:refs.size};
}
export function diffChanges(root,base,head='HEAD') {
  for (const value of [base,head]) if(!/^[a-zA-Z0-9][a-zA-Z0-9._/-]*$/u.test(value)) fail('invalid git revision');
  const raw=execFileSync('git',['diff','--no-renames','--name-status','-z',`${base}...${head}`,'--'],{cwd:root,encoding:'utf8'}).split('\0');raw.pop();
  if(raw.length%2) fail('unexpected diff format');
  const changes=[];for(let i=0;i<raw.length;i+=2) changes.push({status:raw[i],path:raw[i+1]});return changes;
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const [root='.',policyPath='config/client-content-policy.json',base,head] = process.argv.slice(2);
  try { const policy=JSON.parse(readFileSync(policyPath,'utf8')); console.log('Content validation passed',validate(root,policy,base?diffChanges(root,base,head):null)); }
  catch(e) { console.error(e.message); process.exitCode=1; }
}
