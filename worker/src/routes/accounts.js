// Team accounts: created and managed by administrators only.
import { HttpError } from '../lib/http.js';
import { text, required, isEmail, auditEntry, passwordProblem } from '../lib/util.js';

export default function register(add) {
  add('POST', '/admin/team', async ({ db, idp, body, user }) => {
    required(body, ['name', 'email', 'password']);
    if (!isEmail(body.email)) throw new HttpError(400, 'Enter a valid email address.');
    if (passwordProblem(body.password)) throw new HttpError(400, passwordProblem(body.password));
    const role = body.role === 'admin' ? 'admin' : 'staff';
    const name = text(body.name, 100);
    const email = text(body.email, 120).toLowerCase();
    const uid = await idp.createUser({ email, password: body.password, displayName: name });
    await idp.updateUser(uid, { claims: { role } });
    await db.commit([
      db.write.set(`team/${uid}`, { uid, name, email, role, title: text(body.title, 80), active: true, createdAt: new Date() }),
      db.write.set(...auditEntry(user, 'create', 'team', uid, `Created ${role} account for ${name}`)),
    ]);
    return { uid };
  }, { admin: true });

  add('PATCH', '/admin/team/:uid', async ({ db, idp, body, user, params }) => {
    const member = await db.get(`team/${params.uid}`);
    if (!member) throw new HttpError(404, 'Team member not found.');
    if (params.uid === user.uid && (body.active === false || (body.role && body.role !== 'admin'))) throw new HttpError(400, 'You cannot deactivate or demote your own account.');
    const changes = {};
    if (['admin', 'staff'].includes(body.role)) changes.role = body.role;
    if (typeof body.active === 'boolean') changes.active = body.active;
    if (body.title !== undefined) changes.title = text(body.title, 80);
    const authChanges = {};
    if (body.password !== undefined) {
      if (passwordProblem(body.password)) throw new HttpError(400, passwordProblem(body.password));
      authChanges.password = body.password; authChanges.revoke = true; // signs them out everywhere
      changes.passwordResetAt = new Date();
    }
    if (changes.role) { authChanges.claims = { role: changes.role }; authChanges.revoke = true; }
    if (changes.active !== undefined) { authChanges.disabled = !changes.active; if (!changes.active) authChanges.revoke = true; }
    if (Object.keys(authChanges).length) await idp.updateUser(params.uid, authChanges);
    await db.commit([
      db.write.patch(`team/${params.uid}`, { ...changes, updatedAt: new Date() }),
      db.write.set(...auditEntry(user, 'update', 'team', params.uid, `Updated ${member.name}: ${Object.entries(changes).map(([k, v]) => (k === 'passwordResetAt' ? 'password reset' : `${k} ${v}`)).join(', ') || 'no changes'}`)),
    ]);
    return { ok: true };
  }, { admin: true });
}
