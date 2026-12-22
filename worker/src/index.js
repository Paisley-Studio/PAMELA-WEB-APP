// Fusion Force API on Cloudflare Workers (served at /api/* through Cloudflare Pages Functions).
// Every protected operation is authorised from the caller's verified Firebase ID token.
//
// Route options:  public · optionalAuth · authed · staff (admin or staff) · admin · raw (handler reads the body)
// Public routes listed in RATE are rate-limited per IP (team members are exempt).
import { HttpError, json, readJson, checkOrigin } from './lib/http.js';
import { createFirestore } from './lib/firestore.js';
import { createIdentity } from './lib/identity.js';
import { verifyIdToken, isStaff, isAdmin } from './lib/auth.js';
import { emulatorHost } from './lib/google.js';
import { rateLimit } from './lib/ratelimit.js';
import setup from './routes/setup.js';
import publicRoutes from './routes/public.js';
import accounts from './routes/accounts.js';
import media from './routes/media.js';
import portal from './routes/portal.js';
import assistant from './routes/assistant.js';
import leads from './routes/leads.js';
import videos from './routes/videos.js';

const RATE = {
  'POST /requests': 'request',
  'POST /subscribe': 'subscribe',
  'POST /leads': 'lead',
  'POST /track': 'track',
  'POST /setup/bootstrap': 'setup',
  'POST /portal/profile': 'profile',
  'POST /assistant': 'assistant',
  'POST /threads': 'message',
  'POST /threads/:id/messages': 'message',
};

const routes = [];
const add = (method, pattern, handler, opts = {}) => routes.push({
  method, handler, opts: { ...opts, limit: RATE[`${method} ${pattern}`] },
  re: new RegExp(`^/api${pattern.replace(/\*(\w+)/g, '(?<$1>.+)').replace(/:(\w+)/g, '(?<$1>[^/]+)')}$`),
});
[setup, publicRoutes, accounts, media, portal, assistant, leads, videos].forEach((register) => register(add));

add('GET', '/health', async ({ env }) => ({
  ok: true,
  projectId: env.FIREBASE_PROJECT_ID,
  emulator: Boolean(emulatorHost(env, 'FIRESTORE_EMULATOR_HOST')),
  credentials: Boolean(env.FIREBASE_SERVICE_ACCOUNT) || Boolean(emulatorHost(env, 'FIRESTORE_EMULATOR_HOST')),
  storage: Boolean(env.MEDIA),
  enquiryEmails: Boolean(env.KEYPOLE_EMAIL && env.RESEND_API_KEY), // /keypole form can send
}), { public: true });

export async function handle(request, env, ctx = {}) {
  const url = new URL(request.url);
  try {
    if (!env.FIREBASE_PROJECT_ID) throw new HttpError(503, 'Server is not configured: FIREBASE_PROJECT_ID is not set.');
    checkOrigin(request, url);
    let params = null;
    const route = routes.find((r) => {
      if (r.method !== request.method) return false;
      const m = r.re.exec(url.pathname);
      if (m) params = { ...(m.groups || {}) };
      return Boolean(m);
    });
    if (!route) throw new HttpError(404, 'Unknown API route.');
    for (const k of Object.keys(params)) { try { params[k] = decodeURIComponent(params[k]); } catch { /* keep raw */ } }

    const { opts } = route;
    let user = null;
    if (!opts.public) {
      const hasToken = (request.headers.get('authorization') || '').startsWith('Bearer ');
      if (opts.optionalAuth && !hasToken) user = null;
      else user = await verifyIdToken(request, env);
      if ((opts.staff || opts.admin) && ['admin', 'staff'].includes(user?.role) && user.provider !== 'password') throw new HttpError(403, 'Team accounts must sign in with email and password.');
      if (opts.staff && !isStaff(user)) throw new HttpError(403, 'Team access only.');
      if (opts.admin && !isAdmin(user)) throw new HttpError(403, 'Administrator access only.');
    }
    const db = createFirestore(env);
    if (opts.limit && !isStaff(user)) await rateLimit({ db, env, request }, opts.limit);
    const c = {
      env, url, params, request, user,
      db, idp: createIdentity(env),
      body: opts.raw ? {} : await readJson(request),
      waitUntil: (p) => (ctx.waitUntil ? ctx.waitUntil(p) : p),
    };
    const result = await route.handler(c);
    return result instanceof Response ? result : json(result);
  } catch (e) {
    if (e instanceof HttpError) return json({ error: e.message, ...e.data }, e.status);
    console.error(`${request.method} ${url.pathname}`, e);
    return json({ error: 'Unexpected server error. Nothing was changed; please try again.' }, 500);
  }
}

export default { fetch: handle };
