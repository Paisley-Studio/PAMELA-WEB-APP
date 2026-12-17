// Firebase initialisation (Auth + Firestore + Analytics). Files live in Cloudflare R2, through the Worker.
import { initializeApp } from 'firebase/app';
import { getAuth, connectAuthEmulator } from 'firebase/auth';
import { getFirestore, connectFirestoreEmulator } from 'firebase/firestore';
import { firebaseConfig, emulators } from '../config/firebase.config.js';
import { isLocal, configured, usingEmulators, available } from './env.js';

export { configured, usingEmulators, available };

export let app = null;
export let auth = null;
export let db = null;

if (available) {
  app = initializeApp(usingEmulators ? { apiKey: 'demo-emulator-key', projectId: emulators.projectId } : firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
  if (usingEmulators) {
    connectAuthEmulator(auth, emulators.auth, { disableWarnings: true });
    connectFirestoreEmulator(db, ...emulators.firestore);
  }
}

/** Google Analytics for the public website (loaded after first paint, never in admin, never locally). */
export async function startAnalytics() {
  if (!configured || usingEmulators || isLocal || !firebaseConfig.measurementId || startAnalytics.done) return;
  startAnalytics.done = true;
  try {
    const { getAnalytics, isSupported } = await import('firebase/analytics');
    if (await isSupported()) getAnalytics(app);
  } catch (e) { console.warn('analytics', e); }
}
