// The signed-in session, rebuilt by services/auth.js from verified token claims.
// Roles: admin | staff (the Fusion Force team) · client (organisations and people working with Pamela).
// UI checks here are conveniences only: Security Rules and the Worker enforce access.
export const session = { user: null, uid: '', name: '', email: '', role: '', member: null, client: null, verified: false };

export const signedIn = () => Boolean(session.user);
export const isStaff = () => session.role === 'admin' || session.role === 'staff';
export const isAdmin = () => session.role === 'admin';
export const isClient = () => session.role === 'client';
/** Where this person belongs after signing in. */
export const homeFor = () => (isStaff() ? '/admin' : '/portal');

export function resetSession() {
  Object.assign(session, { user: null, uid: '', name: '', email: '', role: '', member: null, client: null, verified: false });
}
