// /admin/team: accounts for the Fusion Force team. Administrators manage everything; team members
// handle requests, subscribers, events, testimonials, press, gallery, insights and media.
import { html, mount, $ } from '../core/dom.js';
import { icon, empty, pageHead, badge, avatar } from '../components/ui.js';
import { formModal } from '../components/form.js';
import { confirmDialog } from '../components/modal.js';
import { toast, toastError } from '../components/toast.js';
import * as db from '../services/db.js';
import { api } from '../services/api.js';
import { session } from '../core/session.js';
import { fmtDate } from '../core/format.js';
import { passwordProblem } from '../services/auth.js';

const ROLES = [['staff', 'Team member: requests, subscribers, events, press, gallery, insights'], ['admin', 'Administrator: everything, including content and team']];

export default async function team({ el }) {
  const root = el.appendChild(document.createElement('div'));
  let rows = [];
  mount(root, html`
    ${pageHead({ title: 'Team accounts', icon: 'users-round', lede: 'People who help run the website. Team sign-in is at /admin/signin.', actions: html`<button class="btn btn-primary" data-new>${icon('user-plus')}Add team member</button>` })}
    <section class="card card-flush" data-list><div class="loading"><div class="spinner"></div></div></section>`);
  const list = $('[data-list]', root);
  const render = () => mount(list, rows.length ? html`<div class="table-wrap"><table class="table"><thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th><th>Added</th><th class="right">Actions</th></tr></thead><tbody>
    ${rows.map((m) => html`<tr>
      <td><div class="row">${avatar(m.name)}<div><b>${m.name}</b>${m.uid === session.uid ? html` <span class="tiny muted">(you)</span>` : ''}<div class="tiny muted">${m.title || ''}</div></div></div></td>
      <td>${m.email}</td><td>${m.role === 'admin' ? badge('Administrator', 'brand') : badge('Team member', 'info')}</td>
      <td>${m.active === false ? badge('Deactivated', 'bad') : badge('Active', 'ok')}</td><td>${fmtDate(m.createdAt)}</td>
      <td class="right nowrap">${m.uid === session.uid ? '' : html`
        <button class="btn btn-sm" data-pw="${m.uid}">${icon('key-round')}Reset password</button>
        <button class="btn btn-sm" data-role="${m.uid}" data-to="${m.role === 'admin' ? 'staff' : 'admin'}">${m.role === 'admin' ? 'Make team member' : 'Make administrator'}</button>
        <button class="btn btn-sm ${m.active === false ? '' : 'btn-danger'}" data-active="${m.uid}" data-to="${m.active === false ? '1' : ''}">${m.active === false ? 'Reactivate' : 'Deactivate'}</button>`}</td>
    </tr>`)}</tbody></table></div>` : empty({ icon: 'users-round', title: 'No team members' }));

  root.addEventListener('click', async (e) => {
    if (e.target.closest('[data-new]')) {
      formModal({
        title: 'Add team member', submitLabel: 'Create account',
        intro: html`<p class="muted">Share the email and temporary password with them privately. They can change the password at My account.</p>`,
        fields: [
          { name: 'name', label: 'Full name', required: true, span: 6 }, { name: 'title', label: 'Job title', span: 6, placeholder: 'e.g. Assistant' },
          { name: 'email', label: 'Email', type: 'email', required: true, span: 6 }, { name: 'password', label: 'Temporary password', type: 'password', required: true, span: 6, autocomplete: 'new-password', maxlength: 128, hint: '10+ characters, upper and lower case, a number and a symbol.', validate: (v, all) => passwordProblem(v, { email: all.email, name: all.name }) },
          { name: 'role', label: 'Access', type: 'select', options: ROLES, required: true },
        ],
        values: { role: 'staff' },
        onSubmit: async (v) => { await api.post('/admin/team', v); toast(`Account created for ${v.name}.`); },
      });
      return;
    }
    const pw = e.target.closest('[data-pw]');
    if (pw) {
      const m = rows.find((x) => x.uid === pw.dataset.pw);
      formModal({
        title: `Reset password for ${m.name}`, size: 'sm', submitLabel: 'Set new password',
        intro: html`<p class="muted">They will be signed out everywhere. Give them the new password privately (in person or by phone).</p>`,
        fields: [{ name: 'password', label: 'New temporary password', type: 'password', required: true, autocomplete: 'new-password', maxlength: 128, hint: '10+ characters, upper and lower case, a number and a symbol.', validate: (v) => passwordProblem(v, { email: m.email, name: m.name }) }],
        onSubmit: async (v) => { await api.patch(`/admin/team/${m.uid}`, { password: v.password }); toast(`Password reset for ${m.name}.`); },
      });
      return;
    }
    const r = e.target.closest('[data-role]');
    if (r && await confirmDialog({ title: 'Change access?', text: r.dataset.to === 'admin' ? 'They will be able to change all website content and team accounts.' : 'They will keep access to day-to-day items only.', confirmLabel: 'Change access' })) {
      try { await api.patch(`/admin/team/${r.dataset.role}`, { role: r.dataset.to }); toast('Access updated. It applies the next time they sign in.'); } catch (err) { toastError(err); }
    }
    const a = e.target.closest('[data-active]');
    if (a) {
      const activate = a.dataset.to === '1';
      if (activate || await confirmDialog({ title: 'Deactivate this account?', text: 'They will be signed out and unable to sign in until reactivated.', confirmLabel: 'Deactivate', danger: true })) {
        try { await api.patch(`/admin/team/${a.dataset.active}`, { active: activate }); toast(activate ? 'Account reactivated.' : 'Account deactivated.'); } catch (err) { toastError(err); }
      }
    }
  });
  return db.watch('team', { orderBy: ['createdAt', 'asc'] }, (r) => { rows = r; render(); }, (err) => mount(list, empty({ icon: 'triangle-alert', title: 'Could not load', text: err.message })));
}
