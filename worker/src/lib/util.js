// Shared helpers: validation, US Eastern day keys, random codes and audit entries.
import { HttpError } from './http.js';
import { newId } from './firestore.js';
import { TERMS_VERSION } from '../../../public/src/config/legal.js';

export const text = (v, max = 500) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

export function required(obj, fields, labels = {}) {
  const missing = fields.filter((f) => obj[f] === undefined || obj[f] === null || String(obj[f]).trim() === '');
  if (missing.length) throw new HttpError(400, `Please fill in: ${missing.map((f) => labels[f] || f).join(', ')}.`, { fields: missing });
}

/** The stored proof that someone ticked the Terms & Conditions box. Refuses anything but an explicit yes. */
export function acceptTerms(body, at = new Date()) {
  if (body.terms !== true) throw new HttpError(400, 'Please agree to the Terms & Conditions to continue.');
  return { accepted: true, version: TERMS_VERSION, at };
}

/** Calendar day (YYYY-MM-DD) in Pamela's time zone (US Eastern), the key for analytics. */
export const localDay = (d = new Date()) => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);
export const isDay = (v) => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(`${v}T12:00:00Z`));

/** Strong-password rule for team accounts (mirrors the browser check). */
export function passwordProblem(v = '') {
  if (typeof v !== 'string' || v.length < 10 || v.length > 128) return 'Password must be 10 to 128 characters.';
  if (!/[a-z]/.test(v) || !/[A-Z]/.test(v) || !/\d/.test(v) || !/[^A-Za-z0-9]/.test(v)) return 'Password needs upper and lower case letters, a number and a symbol.';
  if (/^(password|passw0rd|qwerty|letmein|welcome|admin|fusion|pamela|123456)/i.test(v)) return 'This password is too common.';
  return '';
}
export const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(v || '')) && String(v).length <= 120;

export function randomCode(len = 6) {
  const abc = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // no 0/O/1/I/L
  const a = crypto.getRandomValues(new Uint8Array(len));
  return [...a].map((x) => abc[x % abc.length]).join('');
}

export const sha256 = async (s) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))].map((b) => b.toString(16).padStart(2, '0')).join('');

export function auditEntry(user, action, collection, docId, summary) {
  return [`audit_logs/${newId()}`, {
    action, collection, docId, summary: String(summary).slice(0, 500),
    actorUid: user?.uid || 'public', actorName: user?.name || 'Website visitor', actorRole: user?.role || 'public',
    at: new Date(), source: 'worker',
  }];
}

/** Path keys for analytics counters: "/" → "home", "/speaking/keynote-speaking" → "speaking_keynote_speaking". */
export const pathKey = (p) => {
  const k = String(p || '/').replace(/^\/+|\/+$/g, '').replace(/[^a-z0-9]+/gi, '_').toLowerCase().slice(0, 60) || 'home';
  return /^[a-z_]/.test(k) ? k : `p_${k}`; // Firestore field names must not start with a digit
};
