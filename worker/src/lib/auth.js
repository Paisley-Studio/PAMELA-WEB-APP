// Verifies Firebase ID tokens (RS256 against Google's published keys) and exposes the caller.
// Roles are Firebase custom claims written only by this Worker: 'admin' | 'staff' | 'patient'.
import { b64urlDecode, emulatorHost } from './google.js';
import { HttpError } from './http.js';

const JWKS_URL = 'https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com';
let jwks = { keys: new Map(), exp: 0 };

async function publicKey(kid) {
  if (!jwks.keys.has(kid) || jwks.exp < Date.now()) {
    const res = await fetch(JWKS_URL);
    if (!res.ok) throw new HttpError(503, 'Could not load token signing keys.');
    const maxAge = Number(/max-age=(\d+)/.exec(res.headers.get('cache-control') || '')?.[1] || 3600);
    const { keys } = await res.json();
    const map = new Map();
    for (const k of keys) map.set(k.kid, await crypto.subtle.importKey('jwk', k, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']));
    jwks = { keys: map, exp: Date.now() + maxAge * 1000 };
  }
  return jwks.keys.get(kid);
}

const parse = (part) => JSON.parse(new TextDecoder().decode(b64urlDecode(part)));

export async function verifyIdToken(request, env) {
  const header = request.headers.get('authorization') || '';
  if (!header.startsWith('Bearer ')) throw new HttpError(401, 'Sign in to continue.');
  const parts = header.slice(7).split('.');
  if (parts.length !== 3) throw new HttpError(401, 'Malformed session token.');
  let head, claims;
  try { head = parse(parts[0]); claims = parse(parts[1]); } catch { throw new HttpError(401, 'Malformed session token.'); }

  const pid = env.FIREBASE_PROJECT_ID;
  const now = Date.now() / 1000;
  if (!emulatorHost(env, 'FIREBASE_AUTH_EMULATOR_HOST')) {
    if (head.alg !== 'RS256' || !head.kid) throw new HttpError(401, 'Invalid session token.');
    const key = await publicKey(head.kid);
    const ok = key && await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, b64urlDecode(parts[2]), new TextEncoder().encode(`${parts[0]}.${parts[1]}`));
    if (!ok) throw new HttpError(401, 'Invalid session token.');
  } // Auth-emulator tokens are unsigned; only demo-* projects ever reach that branch.
  if (claims.aud !== pid || claims.iss !== `https://securetoken.google.com/${pid}`) throw new HttpError(401, 'Session token is for a different project.');
  if (!claims.sub || claims.exp < now || claims.iat > now + 300) throw new HttpError(401, 'Session expired. Sign in again.');

  if (typeof claims.auth_time === 'number' && claims.auth_time > now + 300) throw new HttpError(401, 'Invalid session token.');
  return {
    uid: claims.sub, email: claims.email || '', name: claims.name || claims.email || '', role: claims.role || '',
    provider: claims.firebase?.sign_in_provider || '', emailVerified: claims.email_verified === true,
  };
}

// Team roles only count for sessions signed in with email + password. A Google (or any other
// provider) session for a team account is treated as having no team access at all.
const TEAM_PROVIDER = 'password';
export const isStaff = (user) => Boolean(user) && (user.role === 'admin' || user.role === 'staff') && user.provider === TEAM_PROVIDER;
export const isAdmin = (user) => Boolean(user) && user.role === 'admin' && user.provider === TEAM_PROVIDER;
