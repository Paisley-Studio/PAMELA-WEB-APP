// Public website content from Firestore (edited in /admin), with Pamela's built-in content as the
// fallback so the site always renders, even before setup or while offline.
import { available } from './env.js';
import { SITE, SERVICES, EVENTS, BOOKS, TESTIMONIALS, PRESS, GALLERY, FAQS, PROGRAMS, PARTNERS, NEWSLETTERS, VIDEOS } from '../config/defaults.js';

const LISTS = ['services', 'events', 'books', 'testimonials', 'press', 'gallery', 'faqs', 'programs', 'partners', 'newsletters', 'videos'];
const GROUPS = ['hero', 'about', 'media', 'newsletter', 'ebook', 'socials', 'expressions', 'poweredBy', 'announcement'];

const byOrder = (a, b) => (a.order ?? 99) - (b.order ?? 99) || String(a.name || a.title || a.outlet || '').localeCompare(String(b.name || b.title || b.outlet || ''));
const withIds = (list, key) => list.map((x, i) => ({ id: x.slug || `${key}-${i + 1}`, active: true, ...x }));

export const FALLBACK = {
  site: SITE,
  services: withIds(SERVICES, 'service'),
  events: withIds(EVENTS, 'event'),
  books: withIds(BOOKS, 'book'),
  testimonials: withIds(TESTIMONIALS, 'testimonial'),
  press: withIds(PRESS, 'press'),
  gallery: withIds(GALLERY, 'photo'),
  faqs: withIds(FAQS, 'faq'),
  programs: withIds(PROGRAMS, 'program'),
  partners: withIds(PARTNERS, 'partner'),
  newsletters: withIds(NEWSLETTERS, 'issue'),
  videos: withIds(VIDEOS, 'video'),
  posts: [],
};

let cache = null; let pending = null; let loads = 0;

export const mergeSite = (site) => {
  if (!site) return SITE;
  const out = { ...SITE, ...site };
  GROUPS.forEach((k) => { out[k] = { ...SITE[k], ...(site[k] || {}) }; });
  return out;
};

// The splash never waits for the database: a returning visitor gets the copy they last saw and a new
// visitor the built-in content, unless the live copy arrives first. It is then used from the next page on.
let edited = false; // after an admin edit, wait for the live copy
const SAVED = 'ff.content';
const saved = () => {
  try {
    const c = JSON.parse(localStorage.getItem(SAVED) || 'null');
    return c?.site ? { ...FALLBACK, ...c, site: mergeSite(c.site) } : null;
  } catch { return null; }
};
// Firestore timestamps become ISO dates, so the saved copy formats like the live one.
const plain = (v) => (typeof v?.toDate === 'function' ? v.toDate().toISOString()
  : Array.isArray(v) ? v.map(plain)
    : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, plain(x)])) : v);

function load() {
  if (!available) return Promise.resolve(FALLBACK);
  const run = ++loads;
  const live = loadLive().then((c) => {
    if (c === FALLBACK || run !== loads) return c;
    cache = c;
    try { localStorage.setItem(SAVED, JSON.stringify(plain(c))); } catch { /* storage blocked or full */ }
    return c;
  });
  const copy = saved();
  const wait = edited ? 4000 : Math.max(150, (copy ? 500 : 1100) - performance.now());
  const late = new Promise((r) => setTimeout(() => r(copy || FALLBACK), wait));
  return Promise.race([live, late]);
}

async function loadLive() {
  try {
    const db = await import('./db.js');
    const safe = (p) => p.catch(() => null);
    const [site, ...lists] = await Promise.all([
      safe(db.get('settings', 'site')),
      ...LISTS.map((n) => safe(db.list(n))),
      safe(db.list('posts', { where: [['published', '==', true]], orderBy: ['publishedAt', 'desc'], limit: 24 })),
    ]);
    if (!site && lists.every((x) => !x)) return FALLBACK; // nothing could be read
    const pick = (rows, key) => (rows && rows.length ? rows.filter((x) => x.active !== false).sort(byOrder) : FALLBACK[key]);
    const out = { site: mergeSite(site), posts: lists[LISTS.length] || [] };
    LISTS.forEach((k, i) => { out[k] = pick(lists[i], k); });
    return out;
  } catch (e) {
    console.warn('Using built-in content', e);
    return FALLBACK;
  }
}

/** All public content. Cached for the visit; `fresh` reloads (after admin edits). */
export function content(fresh = false) {
  if (fresh) { cache = null; pending = null; }
  if (cache) return Promise.resolve(cache);
  pending ||= load().then((c) => { cache ||= c; pending = null; return cache; });
  return pending;
}
export const invalidate = () => { cache = null; pending = null; loads++; edited = true; };

/** Only site paths and https:// links are ever rendered from editable content (never javascript: etc.). */
export const safeUrl = (u) => { const v = String(u || '').trim(); return /^\/(?!\/)/.test(v) || /^https:\/\/[^\s"'<>]+$/i.test(v) ? v : ''; };
export const telHref = (phone) => `tel:${String(phone || '').replace(/[^\d+]/g, '')}`;

/** "**Heading**" lines become headings, "• " lines bullets, blank lines split paragraphs. */
export function richBlocks(text = '') {
  const blocks = [];
  let para = [];
  const flush = () => { if (para.length) blocks.push({ type: 'p', text: para.join(' ') }); para = []; };
  for (const raw of String(text).split('\n')) {
    const line = raw.trim();
    if (/^\*\*.+\*\*$/.test(line)) { flush(); blocks.push({ type: 'h', text: line.slice(2, -2).trim() }); } else if (/^[•\-*]\s+/.test(line)) { flush(); blocks.push({ type: 'li', text: line.replace(/^[•\-*]\s+/, '') }); } else if (line) para.push(line); else flush();
  }
  flush();
  return blocks;
}

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
/** "2026-10-01" → { day: '01', mon: 'Oct', long: 'October 1, 2026', past } */
export function eventDate(d) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(d || '')) return null;
  const [y, m, day] = d.split('-').map(Number);
  const past = new Date(`${d}T23:59:59`) < new Date();
  return { day: String(day).padStart(2, '0'), mon: MONTHS[m - 1].slice(0, 3), long: `${MONTHS[m - 1]} ${day}, ${y}`, year: y, past };
}
