// /rss.xml: RSS feed of published Insights (for readers, podcasts apps and search engines).
import { ORIGIN, BRAND } from '../public/src/config/seo.js';
import { query } from './_lib/public-data.js';

const esc = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export async function onRequest() {
  const posts = (await query('posts', { where: ['published', true], limit: 100 })).sort((a, b) => String(b.publishedAt).localeCompare(String(a.publishedAt))).slice(0, 30);
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
  <title>${esc(`Insights · ${BRAND}`)}</title>
  <link>${ORIGIN}/insights</link>
  <atom:link href="${ORIGIN}/rss.xml" rel="self" type="application/rss+xml"/>
  <description>Leadership, confidence, identity and hospitality insights from Pamela Robinson.</description>
  <language>en-us</language>
${posts.map((p) => `  <item><title>${esc(p.title)}</title><link>${ORIGIN}/insights/${p.id}</link><guid isPermaLink="true">${ORIGIN}/insights/${p.id}</guid>${p.publishedAt ? `<pubDate>${new Date(p.publishedAt).toUTCString()}</pubDate>` : ''}<description>${esc(p.summary)}</description></item>`).join('\n')}
</channel>
</rss>`;
  return new Response(xml, { headers: { 'content-type': 'application/rss+xml; charset=utf-8', 'cache-control': 'public, max-age=1800' } });
}
