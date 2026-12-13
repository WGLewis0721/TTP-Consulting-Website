import { createServer } from 'node:http';
import { readFile, readdir } from 'node:fs/promises';
import { extname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createBookingService, createBookingHandler } from './booking.mjs';

const mime = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png',
  '.woff2': 'font/woff2', '.xml': 'application/xml; charset=utf-8',
};
const root = new URL('./dist/', import.meta.url);
const files = new Map();
const pageAliases = new Map();
for (const entry of await readdir(root, { recursive: true, withFileTypes: true })) {
  if (!entry.isFile()) continue;
  const absolute = join(entry.parentPath, entry.name);
  const route = '/' + relative(fileURLToPath(root), absolute).split(sep).map(encodeURIComponent).join('/');
  const body = await readFile(absolute);
  const resource = {
    body,
    contentType: mime[extname(entry.name)] || 'application/octet-stream',
    cache: route.startsWith('/assets/') ? 'public, max-age=31536000, immutable' : 'no-store',
  };
  files.set(route, resource);
  if (entry.name === 'index.html') {
    const directory = route.slice(0, -'index.html'.length);
    files.set(directory, resource);
    const canonical = directory.length > 1 ? directory.slice(0, -1) : '/';
    pageAliases.set(route, canonical);
    if (directory !== canonical) pageAliases.set(directory, canonical);
    if (directory !== '/') files.set(directory.slice(0, -1), resource);
  }
}

const booking = createBookingHandler(createBookingService());
createServer((req, res) => {
  const path = req.url?.split('?')[0] || '/';
  if (path.startsWith('/api/booking/')) {
    void booking(req,res,path);
    return;
  }
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { Allow: 'GET, HEAD' }).end();
    return;
  }

  const indexableBuild = files.has('/sitemap.xml');
  const canonicalPath = pageAliases.get(path);
  if (indexableBuild && canonicalPath) {
    const query = req.url.slice(path.length);
    res.writeHead(308, { Location: canonicalPath + query }).end();
    return;
  }
  const found = files.get(path);
  const pageFallback = extname(path) ? undefined : files.get('/404.html');
  const resource = found ?? pageFallback;
  if (!resource) {
    res.writeHead(404).end();
    return;
  }

  res.writeHead(found ? 200 : 404, {
    'Content-Type': resource.contentType,
    'Content-Length': resource.body.length,
    'Cache-Control': resource.cache,
    'X-Content-Type-Options': 'nosniff',
    ...(!found || !indexableBuild || path==='/404.html' ? {'X-Robots-Tag': 'noindex, nofollow'} : {}),
  });
  res.end(req.method === 'HEAD' ? undefined : resource.body);
}).listen(Number(process.env.PORT ?? 3000), process.env.HOST ?? '0.0.0.0', function () {
  console.log('TTP preview listening on port ' + this.address().port);
});
