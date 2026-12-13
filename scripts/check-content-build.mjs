// Exercise an actual build with a temporary copy/photo change, then restore
// both the approved source and its generated build, even if the sample fails.
import {readFileSync, writeFileSync, copyFileSync, mkdirSync, rmSync, existsSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {randomUUID} from 'node:crypto';
import assert from 'node:assert/strict';
const service='src/content/services.json', images='src/content/images.json';
const originals=[readFileSync(service),readFileSync(images)];
const copy=JSON.parse(originals[0]), img=JSON.parse(originals[1]);
const folder='public/images/client-editable', created=!existsSync(folder);
const file='sample-build-'+randomUUID()+'.webp', relative='/images/client-editable/'+file;
const temp='public'+relative;
const env={...process.env};delete env.TTP_ENABLE_INDEXING;delete env.TTP_SITE_URL;
const build=()=>{const r=spawnSync(process.platform==='win32'?'npm.cmd':'npm',['run','build'],{env,stdio:'inherit',shell:process.platform==='win32'});if(r.status!==0)throw new Error('build failed: '+(r.error?.message??r.status));};
try {
  mkdirSync(folder,{recursive:true});copyFileSync('public'+img.planning.src,temp);
  copy.descriptions.strategy='Sample edit for automated verification only.';
  img.headshot={...img.planning,src:relative,alt:'Temporary automated preview photo'};
  writeFileSync(service,JSON.stringify(copy,null,2)+'\n');writeFileSync(images,JSON.stringify(img,null,2)+'\n');
  build();
  assert.ok(readFileSync('dist/services/index.html','utf8').includes(copy.descriptions.strategy));
  for(const page of ['dist/index.html','dist/about/index.html'])assert.ok(readFileSync(page,'utf8').includes(relative));
  assert.ok(existsSync('dist'+relative));
  console.log('Sample service and photo change rendered in built HTML.');
} finally {
  writeFileSync(service,originals[0]);writeFileSync(images,originals[1]);rmSync(temp,{force:true});
  if(created)rmSync(folder,{recursive:true,force:true});
  // Never leave the sample site as a deployable build.
  rmSync('dist',{recursive:true,force:true});build();
}
