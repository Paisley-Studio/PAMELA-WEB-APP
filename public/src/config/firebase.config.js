// Firebase web configuration for Pamela Robinson · Fusion Force (project pamela-1b553).
//
// These values identify the project and are safe to ship to browsers; access is controlled by
// Authentication, Firestore Security Rules and the Worker. Service-account keys NEVER go here.
export const firebaseConfig = {
  apiKey: 'AIzaSyCmbuf6xixuvjc8nbPbcLKSgG0AX3aUQsk',
  authDomain: 'pamela-1b553.firebaseapp.com',
  projectId: 'pamela-1b553',
  storageBucket: 'pamela-1b553.firebasestorage.app',
  messagingSenderId: '873534457595',
  appId: '1:873534457595:web:ca9834325b66a68617d25e',
  measurementId: 'G-ZC2NDCJPBW',
};

// Local development (localhost / 127.0.0.1) can use the Firebase Emulator Suite so testing never
// touches live data. Set `enabled: true` and run `npm run emulators` to use them; with `false`,
// localhost talks to the live pamela-1b553 project.
export const emulators = {
  enabled: false,
  projectId: 'demo-pamela',
  auth: 'http://127.0.0.1:9301',
  firestore: ['127.0.0.1', 8182],
};
