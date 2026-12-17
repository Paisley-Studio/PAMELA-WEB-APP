// Authentication.
//  - Team (admin / staff): accounts created only by an administrator (or once at /setup); email +
//    password; session ends with the browser tab and after 30 minutes idle.
//  - Clients: create their own portal at /register with email + password (email verification) or with
//    Google, and sign in at /signin the same way. Google sessions never get team access.
import {
  onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, sendEmailVerification, signOut, sendPasswordResetEmail,
  setPersistence, browserSessionPersistence, browserLocalPersistence, updatePassword, EmailAuthProvider, reauthenticateWithCredential,
  GoogleAuthProvider, signInWithPopup,
} from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db, available } from './firebase.js';
import { session, resetSession, isStaff } from '../core/session.js';

const listeners = new Set();
export const onSessionChange = (fn) => { listeners.add(fn); return () => listeners.delete(fn); };

const TEAM = ['admin', 'staff'];

export async function loadSession(user, forceRefresh = false) {
  if (!user) { resetSession(); return; }
  const { claims } = await user.getIdTokenResult(forceRefresh);
  const viaPassword = claims.firebase?.sign_in_provider === 'password';
  const role = (TEAM.includes(claims.role) && viaPassword) || claims.role === 'client' ? claims.role : '';
  const read = async (col) => { try { const s = await getDoc(doc(db, col, user.uid)); return s.exists() ? { id: s.id, ...s.data() } : null; } catch { return null; } };
  const [member, client] = await Promise.all([TEAM.includes(role) ? read('team') : null, role === 'client' ? read('clients') : null]);
  Object.assign(session, {
    user, uid: user.uid, email: user.email || '', role, member, client, verified: Boolean(user.emailVerified),
    name: member?.name || client?.fullName || user.displayName || user.email || '',
  });
}

/** Client sign-up: creates the Firebase account; the portal profile is created by the Worker (/api/portal/profile). */
export async function createAccount(email, password) {
  await setPersistence(auth, browserLocalPersistence);
  const { user } = await createUserWithEmailAndPassword(auth, email.trim(), password);
  sendEmailVerification(user).catch(() => {});
  return user;
}
/** Clients: create an account or sign in with Google (one step for both). */
export async function signInWithGoogle() {
  await setPersistence(auth, browserLocalPersistence);
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  const { user } = await signInWithPopup(auth, provider);
  const { claims } = await user.getIdTokenResult(true);
  if (TEAM.includes(claims.role)) {
    await signOut(auth); resetSession();
    throw Object.assign(new Error('This is a Fusion Force team account. Team members sign in at /admin/signin with their email and password.'), { code: 'wrong-door' });
  }
  await loadSession(user, true);
  return session;
}
export const resendVerification = () => (auth.currentUser ? sendEmailVerification(auth.currentUser) : Promise.resolve());
export const refreshSession = () => loadSession(auth.currentUser, true);

/** Resolves once the first auth state is known; later changes notify listeners. */
export function initAuth() {
  if (!available) return Promise.resolve();
  return new Promise((resolve) => {
    let first = true;
    onAuthStateChanged(auth, async (user) => {
      try { await loadSession(user); } catch { resetSession(); }
      if (first) { first = false; resolve(); } else listeners.forEach((fn) => fn());
      watchIdle();
    });
  });
}

export async function signIn(email, password, remember = false) {
  // Team sessions end with the browser tab (shared computers at events and offices); clients may stay signed in.
  await setPersistence(auth, remember ? browserLocalPersistence : browserSessionPersistence);
  const { user } = await signInWithEmailAndPassword(auth, email.trim(), password);
  await loadSession(user, true);
  return session;
}

export async function changePassword(current, next) {
  const user = auth.currentUser;
  await reauthenticateWithCredential(user, EmailAuthProvider.credential(user.email, current));
  await updatePassword(user, next);
}

export const PASSWORD_RULES = [
  ['len', 'At least 10 characters', (v) => v.length >= 10],
  ['case', 'Upper and lower case', (v) => /[a-z]/.test(v) && /[A-Z]/.test(v)],
  ['num', 'A number', (v) => /\d/.test(v)],
  ['sym', 'A symbol (e.g. ! ? # @)', (v) => /[^A-Za-z0-9]/.test(v)],
];
const COMMON = /^(password|passw0rd|qwerty|letmein|welcome|admin|fusion|pamela|123456|iloveyou)/i;
/** Returns an error message, or '' when the password is strong enough. */
export function passwordProblem(v = '', { email = '', name = '' } = {}) {
  const missing = PASSWORD_RULES.filter(([, , test]) => !test(v)).map(([, label]) => label.toLowerCase());
  if (missing.length) return `Needs ${missing.join(', ')}.`;
  if (COMMON.test(v)) return 'This password is too common. Choose something less guessable.';
  const local = String(email).split('@')[0].toLowerCase();
  if (local.length > 3 && v.toLowerCase().includes(local)) return 'Do not use your email address in your password.';
  const first = String(name).split(' ')[0].toLowerCase();
  if (first.length > 3 && v.toLowerCase().includes(first)) return 'Do not use your name in your password.';
  return '';
}

export const resetPassword = (email) => sendPasswordResetEmail(auth, email.trim());
export const idToken = () => (auth?.currentUser ? auth.currentUser.getIdToken() : null);

export async function signOutUser() {
  await signOut(auth);
  resetSession();
}

// Team sessions end after 30 minutes without activity.
let idleTimer = null; let idleBound = false;
function watchIdle() {
  clearTimeout(idleTimer);
  if (!isStaff()) return;
  const arm = () => {
    clearTimeout(idleTimer);
    idleTimer = setTimeout(async () => { if (!isStaff()) return; await signOutUser(); location.assign('/admin/signin?reason=idle'); }, 30 * 60_000);
  };
  if (!idleBound) {
    idleBound = true;
    ['pointerdown', 'keydown', 'scroll'].forEach((t) => window.addEventListener(t, () => { if (isStaff()) arm(); }, { passive: true, capture: true }));
  }
  arm();
}

export function authMessage(error) {
  const code = error?.code || '';
  if (code === 'wrong-door') return error.message;
  if (/invalid-credential|wrong-password|user-not-found|invalid-email|invalid-login/.test(code)) return 'The email or password is incorrect.';
  if (/email-already-in-use/.test(code)) return 'An account with this email already exists. Sign in instead, or reset your password.';
  if (/weak-password|password-does-not-meet-requirements/.test(code)) return 'Choose a stronger password.';
  if (/user-disabled/.test(code)) return 'This account has been deactivated. Please contact the administrator.';
  if (/too-many-requests/.test(code)) return 'Too many attempts. For your security, wait a few minutes and try again.';
  if (/requires-recent-login/.test(code)) return 'For your security, sign in again and retry.';
  if (/popup-closed-by-user|cancelled-popup-request/.test(code)) return 'Google sign-in was closed before it finished.';
  if (/popup-blocked/.test(code)) return 'Your browser blocked the Google window. Allow pop-ups for this site and try again.';
  if (/account-exists-with-different-credential/.test(code)) return 'This email already has a portal. Sign in with your email and password.';
  if (/operation-not-allowed/.test(code)) return 'This sign-in method is not switched on yet. Please use email and password, or contact Fusion Force.';
  if (/unauthorized-domain/.test(code)) return 'Google sign-in is not yet allowed on this web address. Please use email and password for now.';
  if (/network-request-failed/.test(code)) return 'Cannot reach the sign-in service. Check your connection.';
  return error?.message || 'Something went wrong. Please try again.';
}
