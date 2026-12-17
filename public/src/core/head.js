// Keeps <title>, description, canonical and social tags in step with the page while navigating.
import { metaFor, ORIGIN, BRAND } from '../config/seo.js';

const set = (sel, attr, value) => { const el = document.head.querySelector(sel); if (el && value) el.setAttribute(attr, value); };

let custom = null; // a page that set its own title (e.g. an article) keeps it
export function applyHead(path, extra = {}) {
  const own = Object.keys(extra).length > 0;
  if (!own && custom === path) return;
  custom = own ? path : null;
  const meta = { ...(metaFor(path) || {}), ...extra };
  const title = meta.title || BRAND;
  document.title = title;
  const canonical = `${ORIGIN}${path === '/' ? '/' : path}`;
  set('meta[name="description"]', 'content', meta.description);
  set('link[rel="canonical"]', 'href', canonical);
  set('meta[property="og:url"]', 'content', canonical);
  set('meta[property="og:title"]', 'content', title);
  set('meta[property="og:description"]', 'content', meta.description);
  set('meta[name="twitter:title"]', 'content', title);
  set('meta[name="twitter:description"]', 'content', meta.description);
}
