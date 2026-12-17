// First-time setup: creates the first administrator and seeds Pamela's content from
// public/src/config/defaults.js (settings, services, events, books, testimonials, press, gallery, FAQs).
import { HttpError } from '../lib/http.js';
import { securitySettings } from '../lib/security.js';
import { text, required, isEmail, auditEntry, passwordProblem } from '../lib/util.js';
import { SITE, SERVICES, EVENTS, BOOKS, TESTIMONIALS, PRESS, GALLERY, FAQS, PROGRAMS, PARTNERS, NEWSLETTERS } from '../../../public/src/config/defaults.js';

async function sameSecret(given, expected) {
  if (typeof given !== 'string' || !given || !expected) return false;
  const enc = new TextEncoder();
  const [a, b] = await Promise.all([given, expected].map((v) => crypto.subtle.digest('SHA-256', enc.encode(v))));
  const x = new Uint8Array(a); const y = new Uint8Array(b);
  let diff = 0;
  for (let i = 0; i < x.length; i++) diff |= x[i] ^ y[i];
  return diff === 0;
}

export function seedWrites(w, now) {
  const many = (col, list, key) => list.map((x, i) => w.set(`${col}/${x.slug || `${key}-${i + 1}`}`, { ...x, active: true, updatedAt: now }));
  return [
    w.set('settings/site', { ...SITE, bootstrapped: true, updatedAt: now }),
    ...many('services', SERVICES, 'service'), ...many('events', EVENTS, 'event'), ...many('books', BOOKS, 'book'),
    ...many('testimonials', TESTIMONIALS, 'testimonial'), ...many('press', PRESS, 'press'), ...many('gallery', GALLERY, 'gallery'), ...many('faqs', FAQS, 'faq'),
    ...many('programs', PROGRAMS, 'program'), ...many('partners', PARTNERS, 'partner'), ...many('newsletters', NEWSLETTERS, 'issue'),
  ];
}

export default function register(add) {
  add('GET', '/setup/status', async ({ db }) => {
    const [site, sec] = await Promise.all([db.get('settings/site'), securitySettings(db)]);
    return { bootstrapped: Boolean(site?.bootstrapped), disabled: sec.setupDisabled };
  }, { public: true });

  add('POST', '/setup/bootstrap', async ({ db, idp, env, body }) => {
    // Checked first, before the secret: a disabled setup page reveals nothing and accepts nothing.
    if ((await securitySettings(db)).setupDisabled) throw new HttpError(404, 'This page is not available.');
    if (!env.BOOTSTRAP_SECRET) throw new HttpError(503, 'BOOTSTRAP_SECRET is not configured on the server.');
    if (!(await sameSecret(body.secret, env.BOOTSTRAP_SECRET))) throw new HttpError(403, 'The setup secret is incorrect.');
    required(body, ['fullName', 'email', 'password'], { fullName: 'full name' });
    if (!isEmail(body.email)) throw new HttpError(400, 'Enter a valid email address.');
    if (passwordProblem(body.password)) throw new HttpError(400, passwordProblem(body.password));
    if ((await db.get('settings/site'))?.bootstrapped) throw new HttpError(409, 'This site has already been set up. Sign in at /admin/signin.');

    const fullName = text(body.fullName, 100);
    const email = text(body.email, 120).toLowerCase();
    const uid = await idp.createUser({ email, password: body.password, displayName: fullName });
    await idp.updateUser(uid, { claims: { role: 'admin' } });
    const now = new Date();
    const w = db.write;
    await db.commit([
      w.set(`team/${uid}`, { uid, name: fullName, email, role: 'admin', title: 'Administrator', active: true, createdAt: now }),
      ...seedWrites(w, now),
      // Setup locks itself as soon as the first administrator exists (Admin → Site security can reopen it).
      w.set('settings/security', { setupDisabled: true, registrationDisabled: false, updatedAt: now, updatedBy: fullName }),
      w.set(...auditEntry({ uid, name: fullName, role: 'admin' }, 'bootstrap', 'settings', 'site', 'Website set up and content seeded')),
    ]);
    return { ok: true };
  }, { public: true });
}
