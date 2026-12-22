// Client portal: profiles, conversations with the team, and client access management.
// Messages are written here (never from the browser) so the sender is always the verified caller.
import { HttpError } from '../lib/http.js';
import { newId } from '../lib/firestore.js';
import { text, required, localDay, auditEntry, acceptTerms } from '../lib/util.js';
import { isStaff } from '../lib/auth.js';
import { securitySettings } from '../lib/security.js';

/** Attaches booking requests sent with this (verified) email before the portal existed. */
async function linkRequests(db, user) {
  if (!user.emailVerified || !user.email) return 0;
  const rows = await db.query('requests', [['email', '==', user.email.toLowerCase()]], { limit: 100 });
  const loose = rows.filter((r) => !r.uid);
  if (!loose.length) return 0;
  await db.commit(loose.map((r) => db.write.merge(`requests/${r.id}`, { uid: user.uid })));
  return loose.length;
}

async function threadFor(db, id, user) {
  const t = await db.get(`threads/${id}`);
  if (!t) throw new HttpError(404, 'Conversation not found.');
  const staff = isStaff(user);
  if (!staff && t.uid !== user.uid) throw new HttpError(403, 'This conversation is private.');
  return { t, staff };
}

export default function register(add) {
  // Creates or updates the client's portal profile and grants the client role.
  add('POST', '/portal/profile', async ({ db, idp, body, user }) => {
    if (['admin', 'staff'].includes(user.role)) throw new HttpError(400, 'Team accounts do not have a client portal.');
    required(body, ['fullName', 'organization'], { fullName: 'full name', organization: 'organisation' });
    if (body.consent !== true) throw new HttpError(400, 'Please accept the privacy policy to continue.');
    const existing = await db.get(`clients/${user.uid}`);
    if (existing?.active === false) throw new HttpError(403, 'This portal has been deactivated. Please contact Fusion Force.');
    if (!existing && (await securitySettings(db)).registrationDisabled) throw new HttpError(403, 'New client portals are not being created at the moment. Please contact Fusion Force.');
    const now = new Date();
    const terms = existing?.terms?.accepted ? existing.terms : acceptTerms(body, now);
    const profile = {
      uid: user.uid, email: user.email.toLowerCase(), verified: user.emailVerified,
      fullName: text(body.fullName, 100), organization: text(body.organization, 120), jobTitle: text(body.jobTitle, 80),
      phone: text(body.phone, 30), country: text(body.country, 60), active: true, terms, updatedAt: now, ...(existing ? {} : { createdAt: now }),
    };
    const { id: _id, ...prior } = existing || {};
    await db.commit([
      db.write.set(`clients/${user.uid}`, { ...prior, ...profile }),
      ...(existing ? [] : [db.write.increment(`analytics/${localDay()}`, { signups: 1 }), db.write.set(...auditEntry(user, 'create', 'clients', user.uid, `New client portal: ${profile.fullName} (${profile.organization})`))]),
    ]);
    if (user.role !== 'client') await idp.updateUser(user.uid, { claims: { role: 'client' }, displayName: profile.fullName });
    const linked = await linkRequests(db, user).catch(() => 0);
    return { ok: true, linked };
  }, { authed: true });

  add('POST', '/portal/link', async ({ db, user }) => {
    if (user.role !== 'client') return { linked: 0 };
    const linked = await linkRequests(db, user);
    if (user.emailVerified) await db.commit([db.write.merge(`clients/${user.uid}`, { verified: true })]).catch(() => {});
    return { linked };
  }, { authed: true });

  // New conversation: a client writes to the team, or the team writes to a client (body.uid).
  add('POST', '/threads', async ({ db, body, user }) => {
    required(body, ['subject', 'text']);
    const staff = isStaff(user);
    if (!staff && user.role !== 'client') throw new HttpError(403, 'Create your client portal first.');
    const uid = staff ? text(body.uid, 128) : user.uid;
    const client = await db.get(`clients/${uid}`);
    if (!client) throw new HttpError(404, 'Client not found.');
    if (!staff && client.active === false) throw new HttpError(403, 'This portal has been deactivated.');
    const id = newId(); const now = new Date(); const msg = text(body.text, 4000);
    await db.commit([
      db.write.create(`threads/${id}`, {
        uid, subject: text(body.subject, 120), name: client.fullName, organization: client.organization, email: client.email, status: 'open',
        lastMessage: msg.slice(0, 160), unreadStaff: !staff, unreadClient: staff, createdAt: now, updatedAt: now,
      }),
      db.write.set(`threads/${id}/messages/${newId()}`, { from: staff ? 'staff' : 'client', name: staff ? user.name : client.fullName, text: msg, at: now }),
    ]);
    return { id };
  }, { authed: true });

  add('POST', '/threads/:id/messages', async ({ db, params, body, user }) => {
    const { t, staff } = await threadFor(db, params.id, user);
    if (!staff && t.status === 'closed') throw new HttpError(400, 'This conversation is closed. Start a new one from Messages.');
    const msg = text(body.text, 4000);
    if (!msg) throw new HttpError(400, 'Write a message first.');
    const now = new Date();
    await db.commit([
      db.write.set(`threads/${params.id}/messages/${newId()}`, { from: staff ? 'staff' : 'client', name: staff ? user.name : t.name, text: msg, at: now }),
      db.write.merge(`threads/${params.id}`, { lastMessage: msg.slice(0, 160), updatedAt: now, unreadStaff: !staff, unreadClient: staff, ...(staff ? { status: 'open' } : {}) }),
    ]);
    return { ok: true };
  }, { authed: true });

  add('POST', '/threads/:id/read', async ({ db, params, user }) => {
    const { staff } = await threadFor(db, params.id, user);
    await db.commit([db.write.merge(`threads/${params.id}`, staff ? { unreadStaff: false } : { unreadClient: false })]);
    return { ok: true };
  }, { authed: true });

  add('PATCH', '/admin/threads/:id', async ({ db, params, body, user }) => {
    if (!['open', 'closed'].includes(body.status)) throw new HttpError(400, 'Unknown status.');
    await db.commit([db.write.merge(`threads/${params.id}`, { status: body.status, unreadStaff: false }), db.write.set(...auditEntry(user, 'update', 'threads', params.id, `Conversation ${body.status === 'closed' ? 'closed' : 'reopened'}`))]);
    return { ok: true };
  }, { staff: true });

  add('DELETE', '/admin/threads/:id', async ({ db, params, user }) => {
    const msgs = await db.query('messages', [], { parent: `threads/${params.id}`, limit: 500 });
    await db.commit([...msgs.map((m) => db.write.delete(`threads/${params.id}/messages/${m.id}`)), db.write.delete(`threads/${params.id}`), db.write.set(...auditEntry(user, 'delete', 'threads', params.id, 'Deleted a conversation'))]);
    return { ok: true };
  }, { admin: true });

  // Deactivate / reactivate a client portal (also blocks sign-in and ends their sessions).
  // Site security switches (administrators only), stored in settings/security.
  add('POST', '/admin/security', async ({ db, body, user }) => {
    const current = await securitySettings(db);
    const next = {
      setupDisabled: typeof body.setupDisabled === 'boolean' ? body.setupDisabled : current.setupDisabled,
      registrationDisabled: typeof body.registrationDisabled === 'boolean' ? body.registrationDisabled : current.registrationDisabled,
    };
    const changed = Object.keys(next).filter((k) => next[k] !== current[k]);
    if (!changed.length) return { ok: true, ...next };
    const label = { setupDisabled: (v) => `Setup page ${v ? 'disabled' : 'ENABLED'}`, registrationDisabled: (v) => `Client registration ${v ? 'closed' : 'opened'}` };
    await db.commit([
      db.write.set('settings/security', { ...next, updatedAt: new Date(), updatedBy: user.name }),
      db.write.set(...auditEntry(user, 'update', 'settings', 'security', changed.map((k) => label[k](next[k])).join(' · '))),
    ]);
    return { ok: true, ...next };
  }, { admin: true });

  add('PATCH', '/admin/clients/:uid', async ({ db, idp, params, body, user }) => {
    const c = await db.get(`clients/${params.uid}`);
    if (!c) throw new HttpError(404, 'Client not found.');
    if (typeof body.active !== 'boolean') throw new HttpError(400, 'Nothing to change.');
    await idp.updateUser(params.uid, { disabled: !body.active, ...(body.active ? {} : { revoke: true }) });
    await db.commit([db.write.merge(`clients/${params.uid}`, { active: body.active, updatedAt: new Date() }), db.write.set(...auditEntry(user, 'update', 'clients', params.uid, `${body.active ? 'Reactivated' : 'Deactivated'} the portal of ${c.fullName}`))]);
    return { ok: true };
  }, { staff: true });
}
