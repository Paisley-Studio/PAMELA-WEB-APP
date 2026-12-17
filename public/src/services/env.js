// Whether Firebase is configured, without loading the Firebase SDK. Public pages import this file
// (never services/firebase.js directly) so they can render before the SDK has been downloaded.
import { firebaseConfig, emulators } from '../config/firebase.config.js';

export const isLocal = ['localhost', '127.0.0.1'].includes(location.hostname);
export const configured = Boolean(firebaseConfig.apiKey && firebaseConfig.projectId);
export const usingEmulators = isLocal && emulators.enabled;
export const available = configured || usingEmulators;
