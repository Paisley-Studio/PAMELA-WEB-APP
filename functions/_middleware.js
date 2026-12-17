// Cloudflare Pages middleware: search-engine friendly HTML for every public page.
//
// The site is a single-page app, so every URL is served the same index.html. Before it leaves
// Cloudflare, this rewrites the <head> for the requested path (title, description, canonical link,
// social preview tags and image, robots, verification tags and schema.org structured data) so Google,
// Bing, LinkedIn, WhatsApp, Facebook and X see the right page without running JavaScript. It also:
//   • redirects www.pamela-fusionforce.com (and http) to https://pamela-fusionforce.com (one canonical host)
//   • marks *.pages.dev preview hosts "noindex" so they never compete with the real domain
//   • reads titles edited in Admin → Content → SEO, and live articles / events, from Firestore
import { metaFor, structuredData, NOINDEX, ORIGIN, absUrl } from '../public/src/config/seo.js';
import { getDoc, query } from './_lib/public-data.js';

const CANONICAL_HOST = new URL(ORIGIN).host;
const ldJson = (data) => JSON.stringify(data).replace(/</g, '\\u003c');
const attr = (s) => String(s || '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

async function liveMeta(path) {
  const settings = await getDoc('settings/site');
  const seo = settings?.seo || {};
  let meta = metaFor(path);
  const live = {};
  const own = meta?.key && seo[meta.key];
  if (own) meta = { ...meta, ...(own.title ? { title: own.title } : {}), ...(own.description ? { description: own.description } : {}) };
  let m = /^\/insights\/([\w-]+)$/.exec(path);
  if (m) {
    const a = await getDoc(`posts/${m[1]}`);
    if (a?.published) { live.article = a; live.title = a.title; meta = { title: `${a.title} · Fusion Force`, description: a.summary || meta?.description, image: a.cover || meta?.image, type: 'article' }; }
  }
  m = /^\/events\/([\w-]+)$/.exec(path);
  if (m && !meta) {
    const [e] = await query('events', { where: ['slug', m[1]], limit: 1 });
    if (e) { live.event = e; live.title = e.title; meta = { title: `${e.title} · Fusion Force`, description: e.summary, image: e.image }; }
  }
  return { meta, live, seo };
}

export async function onRequest(ctx) {
  const url = new URL(ctx.request.url);
  if (url.pathname.startsWith('/api/')) return ctx.next();

  // One canonical address: https://pamela-fusionforce.com (www and http are redirected permanently).
  if (url.host === `www.${CANONICAL_HOST}` || (url.host === CANONICAL_HOST && url.protocol === 'http:')) {
    return Response.redirect(`${ORIGIN}${url.pathname}${url.search}`, 301);
  }
  // Trailing slashes: /about/ → /about
  if (url.pathname.length > 1 && url.pathname.endsWith('/') && !url.pathname.startsWith('/assets/')) {
    return Response.redirect(`${url.origin}${url.pathname.replace(/\/+$/, '')}${url.search}`, 301);
  }

  // Site security: when an administrator has disabled setup (or client registration), the page
  // simply does not exist. The API refuses these actions too; this keeps the pages out of sight.
  if (url.pathname === '/setup' || url.pathname === '/register') {
    const sec = await getDoc('settings/security', { fresh: true });
    if ((url.pathname === '/setup' && sec?.setupDisabled) || (url.pathname === '/register' && sec?.registrationDisabled)) {
      return new Response(`<!doctype html><meta charset="utf-8"><meta name="robots" content="noindex"><title>Not found</title><body style="font-family:system-ui,sans-serif;text-align:center;padding:80px 20px;color:#181D38"><h1>Page not found</h1><p>${url.pathname === '/register' ? 'New client portals are not being created at the moment.' : 'This page is not available.'}</p><p><a href="/" style="color:#053E91">Back to the website</a></p></body>`, { status: 404, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'x-robots-tag': 'noindex' } });
    }
  }

  const res = await ctx.next();
  const onCanonicalHost = url.host === CANONICAL_HOST;
  const type = res.headers.get('content-type') || '';
  if (!type.includes('text/html')) {
    if (onCanonicalHost) return res;
    const r = new Response(res.body, res);
    r.headers.set('X-Robots-Tag', 'noindex');
    return r;
  }

  const path = url.pathname.replace(/\/+$/, '') || '/';
  const { meta, live, seo } = await liveMeta(path).catch(() => ({ meta: metaFor(path), live: {}, seo: {} }));
  const robots = !onCanonicalHost || NOINDEX.test(path) ? 'noindex, follow' : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';
  const canonical = `${ORIGIN}${path === '/' ? '/' : path}`;
  const image = absUrl(meta?.image);
  const set = (value) => ({ element(el) { el.setAttribute('content', value); } });
  const extra = [
    `<script id="ld-json" type="application/ld+json">${ldJson(structuredData(path, live))}</script>`,
    seo.googleVerification ? `<meta name="google-site-verification" content="${attr(seo.googleVerification)}">` : '',
    seo.bingVerification ? `<meta name="msvalidate.01" content="${attr(seo.bingVerification)}">` : '',
    meta?.type === 'article' && live.article?.publishedAt ? `<meta property="article:published_time" content="${attr(live.article.publishedAt)}">` : '',
  ].join('');

  let rw = new HTMLRewriter()
    .on('meta[name="robots"]', set(robots))
    .on('link[rel="canonical"]', { element(el) { el.setAttribute('href', canonical); } })
    .on('meta[property="og:url"]', set(canonical))
    .on('meta[property="og:image"]', set(image))
    .on('meta[name="twitter:image"]', set(image))
    .on('head', { element(el) { el.append(extra, { html: true }); } });
  if (meta?.type === 'article') rw = rw.on('meta[property="og:type"]', set('article'));
  if (meta) {
    rw = rw
      .on('title', { element(el) { el.setInnerContent(meta.title); } })
      .on('meta[name="description"]', set(meta.description))
      .on('meta[property="og:title"]', set(meta.title))
      .on('meta[property="og:description"]', set(meta.description))
      .on('meta[name="twitter:title"]', set(meta.title))
      .on('meta[name="twitter:description"]', set(meta.description));
  }
  const out = rw.transform(res);
  const headers = new Headers(out.headers);
  if (!onCanonicalHost) headers.set('X-Robots-Tag', 'noindex');
  headers.set('Vary', 'Accept-Encoding');
  headers.set('Cache-Control', 'public, max-age=0, must-revalidate');
  // Unknown addresses answer 404 (the app still shows its friendly "page not found" screen).
  const known = Boolean(meta) || /^\/(admin|portal|setup)(\/|$)/.test(path) || /^\/(speaking|events|insights)\/[\w-]+$/.test(path);
  return new Response(out.body, { status: known ? out.status : 404, headers });
}
