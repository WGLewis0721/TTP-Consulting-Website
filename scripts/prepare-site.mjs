import { readFile, writeFile, rm } from 'node:fs/promises';
import { renderPage, searchContent } from '../.static-render/static-entry.js';

const pages = [
  { path: '/', title: 'Business Strategy & Project Management | TTP Consulting', description: 'TTP Consulting helps organizations manage complex projects, improve operations, and turn strategy into action through founder-led consulting.' },
  { path: '/services', title: 'Project, Strategy & Operations Consulting Services | TTP', description: 'Explore six consulting services for project and program management, strategy, government proposals, events, operations, and technical coordination.' },
  { path: '/about', title: 'Brittany Lee, Founder & Principal Consultant | TTP Consulting', description: 'Meet Brittany Lee, founder of Trust The Process Consulting, and learn how she combines project management, technical insight, and strategic leadership.' },
  { path: '/book-a-consultation', title: 'Book a Consultation | TTP Consulting', description: 'Share your goals, get a preliminary recommendation, and schedule a consultation about strategy, operations, or project delivery with TTP Consulting.' },
  { path: '/privacy', title: 'Privacy | TTP Consulting', description: 'Learn how TTP Consulting handles the information you share when using the online consultation experience.' },
  { path: '/404', file: '404.html' },
];
const output = file => new URL('../dist/' + file, import.meta.url);
const escape = value => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;').replaceAll('>', '&gt;');
const production = process.env.TTP_ENABLE_INDEXING === 'true' && !process.env.TTP_PREVIEW_BASE;
let origin;
if (production) {
  const url = new URL(process.env.TTP_SITE_URL ?? '');
  if (url.protocol !== 'https:' || url.pathname !== '/' || url.search || url.hash ||
      url.port || url.username || url.password || !url.hostname.includes('.')) {
    throw new Error('TTP_SITE_URL must be the approved public HTTPS origin.');
  }
  origin = url.origin;
}

const organizationId = origin + '/#organization';
const websiteId = origin + '/#website';
function schema(path) {
  const { organization, legalName, founder, services } = searchContent;
  const org = {
    '@type': 'Organization', '@id': organizationId, name: organization, legalName,
    url: origin + '/', logo: origin + '/brand/monogram.svg',
    founder: { '@id': origin + '/about#brittany-lee' },
  };
  const person = { '@type': 'Person', '@id': org.founder['@id'], ...founder,
    url: origin + '/about', worksFor: { '@id': organizationId } };
  if (path === '/') return [org, person, { '@type': 'WebSite', '@id': websiteId,
    name: organization, url: origin + '/', publisher: { '@id': organizationId } }];
  if (path === '/about') return [person, { '@type': 'AboutPage', url: origin + path,
    mainEntity: { '@id': person['@id'] }, isPartOf: { '@id': websiteId } }];
  if (path === '/services') return services.map(({id, name, description}) => ({
    '@type': 'Service', name, description, url: origin + path + '#' + id, provider: { '@id': organizationId },
  }));
  return [];
}

for (const page of pages) {
  const file = page.file ?? (page.path === '/' ? 'index.html' : page.path.slice(1) + '/index.html');
  const url = output(file);
  let html = await readFile(url, 'utf8');
  html = html.replace('<div id="root"></div>', () => '<div id="root">' + renderPage(page.path) + '</div>');
  if (page.title) {
    const title = escape(page.title);
    const description = escape(page.description);
    html = html.replace(/<title>[^<]*<\/title>/, '<title>' + title + '</title>')
      .replace(/(<meta property="og:title" content=")[^"]*/, '$1' + title)
      .replace(/(<meta (?:name="description"|property="og:description") content=")[^"]*/g, '$1' + description);
  }
  if (origin && page.title) {
    const canonical = escape(origin + page.path);
    const metadata = [
      '<link rel="canonical" href="' + canonical + '">',
      '<meta property="og:url" content="' + canonical + '">',
      '<meta property="og:site_name" content="TTP Consulting">',
      '<meta property="og:type" content="website">',
      '<meta property="og:image" content="' + escape(origin + searchContent.shareImage.src) + '">',
      '<meta property="og:image:alt" content="' + escape(searchContent.shareImage.alt) + '">',
      '<meta name="twitter:card" content="summary_large_image">',
    ];
    const graph = schema(page.path);
    if (graph.length) metadata.push('<script type="application/ld+json">' +
      JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replaceAll('<', '\\u003c') + '</script>');
    html = html.replace(/\s*<meta name="robots" content="noindex, nofollow"\s*\/?>/, '')
      .replace('</head>', () => '  ' + metadata.join('\n  ') + '\n</head>');
  }
  await writeFile(url, html);
}

if (origin) {
  const entries = pages.filter(page => page.title).map(({path}) => '  <url><loc>' + escape(origin + path) + '</loc></url>');
  await writeFile(output('sitemap.xml'), '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + entries.join('\n') + '\n</urlset>\n');
  await writeFile(output('robots.txt'), 'User-agent: *\nDisallow: /api/\nSitemap: ' + origin + '/sitemap.xml\n');
}
await rm(new URL('../.static-render/', import.meta.url), { recursive: true, force: true });
