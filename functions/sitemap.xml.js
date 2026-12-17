// /sitemap.xml generated live: every public page, offering, event and published article (with images).
import { PAGES, ORIGIN, NOINDEX, absUrl } from '../public/src/config/seo.js';
import { SERVICES, EVENTS } from '../public/src/config/defaults.js';
import { query } from './_lib/public-data.js';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const day = (v) => { const d = v ? new Date(v) : null; return d && !Number.isNaN(d.getTime()) ? d.toISOString().slice(0, 10) : ''; };

export async function onRequest() {
  const [services, events, posts] = await Promise.all([query('services'), query('events'), query('posts', { where: ['published', true], limit: 500 })]);
  const svc = (services.length ? services.filter((s) => s.active !== false) : SERVICES);
  const evs = (events.length ? events.filter((e) => e.active !== false) : EVENTS);
  const today = new Date().toISOString().slice(0, 10);
  const urls = [
    ...Object.keys(PAGES).filter((p) => !NOINDEX.test(p)).map((p) => ({ loc: p, priority: p === '/' ? '1.0' : ['/contact', '/speaking', '/about'].includes(p) ? '0.9' : ['/privacy', '/terms'].includes(p) ? '0.2' : '0.7', changefreq: p === '/' || p === '/insights' || p === '/events' ? 'weekly' : 'monthly', lastmod: today, image: PAGES[p].image })),
    ...svc.map((s) => ({ loc: `/speaking/${s.slug || s.id}`, priority: '0.8', changefreq: 'monthly', lastmod: day(s.updatedAt) })),
    ...evs.map((e) => ({ loc: `/events/${e.slug || e.id}`, priority: e.date && e.date >= today ? '0.9' : '0.5', changefreq: 'weekly', lastmod: day(e.updatedAt), image: e.image })),
    ...posts.map((p) => ({ loc: `/insights/${p.id}`, priority: '0.6', changefreq: 'monthly', lastmod: day(p.updatedAt || p.publishedAt), image: p.cover })),
  ];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${urls.map((u) => `  <url><loc>${esc(ORIGIN + (u.loc === '/' ? '/' : u.loc))}</loc>${u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : ''}<changefreq>${u.changefreq}</changefreq><priority>${u.priority}</priority>${u.image ? `<image:image><image:loc>${esc(absUrl(u.image))}</image:loc></image:image>` : ''}</url>`).join('\n')}
</urlset>`;
  return new Response(xml, { headers: { 'content-type': 'application/xml; charset=utf-8', 'cache-control': 'public, max-age=3600' } });
}
