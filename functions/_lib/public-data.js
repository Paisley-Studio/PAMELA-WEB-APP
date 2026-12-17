// Reads PUBLIC website content from Firestore at the edge (REST + the public web API key), cached for
// 5 minutes in Cloudflare's cache. Only collections the security rules make world-readable are used.
import { firebaseConfig } from '../../public/src/config/firebase.config.js';

const BASE = `https://firestore.googleapis.com/v1/projects/${firebaseConfig.projectId}/databases/(default)/documents`;
const TTL = 300;

function decode(v) {
  if (!v || 'nullValue' in v) return null;
  if ('booleanValue' in v) return v.booleanValue;
  if ('integerValue' in v) return Number(v.integerValue);
  if ('doubleValue' in v) return v.doubleValue;
  if ('stringValue' in v) return v.stringValue;
  if ('timestampValue' in v) return v.timestampValue;
  if ('arrayValue' in v) return (v.arrayValue.values || []).map(decode);
  if ('mapValue' in v) return Object.fromEntries(Object.entries(v.mapValue.fields || {}).map(([k, x]) => [k, decode(x)]));
  return null;
}
const doc = (d) => (d?.fields ? { id: d.name.split('/').pop(), ...decode({ mapValue: { fields: d.fields } }) } : null);

async function cached(key, url, init) {
  const cache = typeof caches !== 'undefined' ? caches.default : null;
  const req = new Request(`https://cache.fusionforce.internal/${encodeURIComponent(key)}`);
  if (cache) { const hit = await cache.match(req); if (hit) return hit.json(); }
  const res = await fetch(url, init);
  if (!res.ok) return null;
  const data = await res.json();
  if (cache) await cache.put(req, new Response(JSON.stringify(data), { headers: { 'cache-control': `public, max-age=${TTL}` } }));
  return data;
}

/** One document, or null (missing, not public, database not created yet, timeout). */
export async function getDoc(path, { fresh = false } = {}) {
  try {
    const url = `${BASE}/${path}?key=${firebaseConfig.apiKey}`;
    const data = await withTimeout(fresh ? fetch(url).then((r) => (r.ok ? r.json() : null)) : cached(`doc:${path}`, url));
    return doc(data);
  } catch { return null; }
}

/** A filtered query (field == value), newest first by `orderBy` when given. */
export async function query(collection, { where, orderBy, limit = 200 } = {}) {
  const structuredQuery = { from: [{ collectionId: collection }], limit };
  if (where) structuredQuery.where = { fieldFilter: { field: { fieldPath: where[0] }, op: 'EQUAL', value: typeof where[1] === 'boolean' ? { booleanValue: where[1] } : { stringValue: String(where[1]) } } };
  if (orderBy) structuredQuery.orderBy = [{ field: { fieldPath: orderBy[0] }, direction: orderBy[1] === 'desc' ? 'DESCENDING' : 'ASCENDING' }];
  try {
    const rows = await withTimeout(cached(`q:${JSON.stringify(structuredQuery)}`, `${BASE}:runQuery?key=${firebaseConfig.apiKey}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ structuredQuery }) }));
    return (rows || []).map((r) => doc(r.document)).filter(Boolean);
  } catch { return []; }
}

const withTimeout = (p, ms = 1500) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), ms))]);
