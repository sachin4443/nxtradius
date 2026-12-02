// Prerenders every route to static HTML (SEO + fast first paint) and writes sitemap.xml, robots.txt and the web manifest.
// Runs after `vite build` (client) and `vite build --ssr` (server bundle).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const SITE = (process.env.SITE_URL || 'https://nxtradius.com').replace(/\/+$/, '');

const { render, staticRoutes } = await import(pathToFileURL(path.join(root, 'dist-ssr', 'entry-server.js')).href);
const template = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');

const write = (route, html) => {
  const file = route === '/' ? path.join(dist, 'index.html') : path.join(dist, route.replace(/^\//, ''), 'index.html');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html);
};

const page = async (route) => {
  const { html, head } = await render(route);
  return template.replace('<!--head-->', head).replace('<!--app-->', html);
};

for (const route of staticRoutes) {
  write(route, await page(route));
  console.log('  prerendered', route);
}
// Admin panel shell: empty root, rendered entirely in the browser
fs.mkdirSync(path.join(dist, 'admin'), { recursive: true });
fs.writeFileSync(path.join(dist, 'admin', 'index.html'), template.replace('<!--head-->', '<title>Admin | NXT RADIUS</title>\n    <meta name="robots" content="noindex,nofollow">').replace('<!--app-->', ''));
// 404 page (served by the server for unknown URLs)
fs.writeFileSync(path.join(dist, '404.html'), await page('/__not-found__'));

const today = new Date().toISOString().slice(0, 10);
const prio = (r) => (r === '/' ? '1.0' : r.startsWith('/products/') ? '0.9' : r === '/privacy' ? '0.3' : '0.8');
fs.writeFileSync(
  path.join(dist, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${staticRoutes
    .map((r) => `  <url><loc>${SITE}${r === '/' ? '/' : r}</loc><lastmod>${today}</lastmod><priority>${prio(r)}</priority></url>`)
    .join('\n')}\n</urlset>\n`,
);
fs.writeFileSync(path.join(dist, 'robots.txt'), `User-agent: *\nAllow: /\nDisallow: /api/\nDisallow: /admin\n\nSitemap: ${SITE}/sitemap.xml\n`);
fs.writeFileSync(
  path.join(dist, 'site.webmanifest'),
  JSON.stringify({ name: 'NXT RADIUS', short_name: 'NXT RADIUS', start_url: '/', display: 'standalone', background_color: '#ffffff', theme_color: '#1f5eff', icons: [{ src: '/favicon-192.png', sizes: '192x192', type: 'image/png' }, { src: '/brand/mark-512.png', sizes: '512x512', type: 'image/png' }] }, null, 2),
);
fs.rmSync(path.join(root, 'dist-ssr'), { recursive: true, force: true });
console.log(`Prerendered ${staticRoutes.length} routes + 404, sitemap.xml, robots.txt, site.webmanifest`);
