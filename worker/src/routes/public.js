// Public website endpoints: booking requests, newsletter sign-ups and anonymous traffic counts.
// Everything is validated here and written with the service account, so the browser can never
// write to these collections directly (see firestore.rules).
import { HttpError } from '../lib/http.js';
import { newId } from '../lib/firestore.js';
import { text, required, isEmail, isDay, localDay, randomCode, sha256, auditEntry, pathKey, acceptTerms } from '../lib/util.js';

const TYPES = ['keynote', 'workshop', 'training', 'consultation', 'media', 'other'];
const FORMATS = ['in-person', 'virtual', 'hybrid', 'undecided'];
const AUDIENCE = ['under-50', '50-200', '200-500', '500+'];
const SKIP = /^\/(admin|api|setup)/;

/** Optional e-mail alert for new requests through a webhook (Zapier, Make, Slack…). Never blocks. */
function notify(env, waitUntil, payload) {
  if (!env.NOTIFY_WEBHOOK_URL || !/^https:\/\//.test(env.NOTIFY_WEBHOOK_URL)) return;
  waitUntil(fetch(env.NOTIFY_WEBHOOK_URL, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(payload) }).catch((e) => console.warn('notify', e)));
}

export default function register(add) {
  add('POST', '/requests', async ({ db, body, env, waitUntil, user }) => {
    if (body.website) return { ok: true, ref: 'FF-THANKS' }; // honeypot: bots get a polite no-op
    required(body, ['fullName', 'email', 'organization', 'eventType', 'details'], { fullName: 'your name', organization: 'organisation', eventType: 'engagement type', details: 'event details' });
    if (!isEmail(body.email)) throw new HttpError(400, 'Enter a valid email address.');
    if (!TYPES.includes(body.eventType)) throw new HttpError(400, 'Choose an engagement type.');
    if (body.consent !== true) throw new HttpError(400, 'Please agree to be contacted about this request.');
    const terms = acceptTerms(body);
    const ref = `FF-${randomCode(6)}`;
    const id = newId();
    const request = {
      ref, status: 'new',
      fullName: text(body.fullName, 100), email: text(body.email, 120).toLowerCase(), phone: text(body.phone, 30),
      organization: text(body.organization, 120), eventType: body.eventType, topic: text(body.topic, 80),
      eventDate: isDay(body.eventDate) ? body.eventDate : '', format: FORMATS.includes(body.format) ? body.format : '',
      audience: AUDIENCE.includes(body.audience) ? body.audience : '', details: text(body.details, 3000), notes: '', terms,
      ...(user?.role === 'client' ? { uid: user.uid } : {}), // sent from a client portal: visible there straight away
      createdAt: new Date(), updatedAt: new Date(),
    };
    await db.commit([
      db.write.create(`requests/${id}`, request),
      db.write.increment(`analytics/${localDay()}`, { requests: 1 }),
      db.write.set(...auditEntry(null, 'request', 'requests', id, `New ${request.eventType} request from ${request.fullName} (${request.organization})`)),
    ]);
    notify(env, waitUntil, { type: 'booking_request', ...request, createdAt: request.createdAt.toISOString(), admin: '/admin/requests' });
    return { ok: true, ref };
  }, { optionalAuth: true });

  add('POST', '/subscribe', async ({ db, body }) => {
    if (body.website) return { ok: true };
    const email = text(body.email, 120).toLowerCase();
    if (!isEmail(email)) throw new HttpError(400, 'Enter a valid email address.');
    const terms = acceptTerms(body);
    const id = (await sha256(email)).slice(0, 32); // one document per address, so duplicates are impossible
    const [existing, site] = await Promise.all([db.get(`subscribers/${id}`), db.get('settings/site')]);
    const ebook = site?.ebook?.file || '';
    if (existing && existing.active !== false && !existing.terms?.accepted) await db.commit([db.write.merge(`subscribers/${id}`, { terms })]);
    if (existing && existing.active !== false) return { ok: true, already: true, ebook };
    const now = new Date();
    await db.commit([
      db.write.set(`subscribers/${id}`, { email, name: text(body.name, 80), source: text(body.source, 30) || 'website', active: true, terms, createdAt: existing?.createdAt || now, updatedAt: now }),
      db.write.increment(`analytics/${localDay()}`, { subscribers: 1 }),
    ]);
    return { ok: true, ebook };
  }, { public: true });

  add('POST', '/track', async ({ db, body, request }) => {
    if (body.event === 'download') { await db.commit([db.write.increment(`analytics/${localDay()}`, { downloads: 1 })]); return { ok: true }; }
    const path = typeof body.path === 'string' ? body.path.slice(0, 120) : '/';
    if (SKIP.test(path)) return { ok: true };
    const fields = { views: 1, [`paths.${pathKey(path)}`]: 1 };
    if (body.first === true) fields.visitors = 1;
    if (['mobile', 'desktop'].includes(body.device)) fields[`devices.${body.device}`] = 1;
    if (body.first === true) {
      // Country from Cloudflare's edge (never the IP itself) and the referring site's host, once per visit.
      const cc = String(request.cf?.country || 'XX').toUpperCase();
      fields[`countries.${/^[A-Z]{2}$/.test(cc) ? cc : 'XX'}`] = 1;
      const ref = typeof body.ref === 'string' ? body.ref.toLowerCase().replace(/^www\./, '').replace(/[^a-z0-9.-]/g, '').slice(0, 60) : '';
      const key = ref ? ref.replace(/[^a-z0-9]/g, '_') : 'direct'; // field names must be plain identifiers
      fields[`refs.${/^[a-z_]/.test(key) ? key : `n${key}`}`] = 1;
    }
    await db.commit([db.write.increment(`analytics/${localDay()}`, fields)]);
    return { ok: true };
  }, { public: true });
}
