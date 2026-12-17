// /admin/account: the signed-in team member's details and password change.
import { html, mount, $, busy } from '../core/dom.js';
import { icon, card, pageHead, kv, badge, alert } from '../components/ui.js';
import { renderFields, readForm } from '../components/form.js';
import { toast } from '../components/toast.js';
import { session } from '../core/session.js';
import { changePassword, passwordProblem, authMessage } from '../services/auth.js';

const fields = [
  { name: 'current', label: 'Current password', type: 'password', required: true, autocomplete: 'current-password' },
  { name: 'next', label: 'New password', type: 'password', required: true, autocomplete: 'new-password', span: 6, validate: (v) => passwordProblem(v, { email: session.email, name: session.name }) },
  { name: 'confirm', label: 'Repeat new password', type: 'password', required: true, autocomplete: 'new-password', span: 6, validate: (v, all) => (v !== all.next ? 'The passwords do not match.' : '') },
];

export default async function account({ el }) {
  const root = el.appendChild(document.createElement('div'));
  mount(root, html`
    ${pageHead({ title: 'My account', icon: 'user-cog' })}
    <div class="grid grid-2">
      ${card({ title: 'Profile', icon: 'user-round', body: kv([['Name', session.name], ['Email', session.email], ['Access', session.role === 'admin' ? badge('Administrator', 'brand') : badge('Team member', 'info')], ['Title', session.member?.title || '']]) })}
      ${card({ title: 'Change password', icon: 'key-round', body: html`<div data-note></div><form novalidate>${renderFields(fields)}<div class="row mt"><button class="btn btn-primary" type="submit">${icon('save')}Update password</button></div></form>` })}
    </div>`);
  const form = $('form', root);
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const { values, valid } = readForm(form, fields);
    if (!valid) return;
    busy($('button[type=submit]', form), async () => {
      try { await changePassword(values.current, values.next); form.reset(); mount($('[data-note]', root), ''); toast('Password updated.'); } catch (err) { mount($('[data-note]', root), alert(authMessage(err), 'bad', 'circle-x')); }
    });
  });
}
