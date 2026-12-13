// Preserve root deployment while supporting GitHub Pages project previews.
export const siteBase = import.meta.env.BASE_URL;
export function sitePath(path: string): string {
  return siteBase + path.replace(/^\//, '');
}
export function pagePath(path: string): string {
  const [route, hash] = path.split('#');
  const clean = route === '/' || siteBase === '/' ? route : route.replace(/\/$/, '') + '/';
  return sitePath(clean) + (hash ? '#' + hash : '');
}
export function currentRoute(path: string): string {
  const base = siteBase.replace(/\/$/, '');
  const relative = base && (path === base || path.startsWith(base + '/')) ? path.slice(base.length) : path;
  return relative.replace(/\/index\.html$/, '/').replace(/\/$/, '') || '/';
}
