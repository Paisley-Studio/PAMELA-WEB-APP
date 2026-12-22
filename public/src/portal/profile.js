// /portal/profile: the client's details and password.
import { html, mount, $, busy } from '../core/dom.js';
import { icon, card, pageHead, alert } from '../components/ui.js';
import { renderFields, readForm } from '../components/form.js';
import { termsField } from '../components/terms.js';
import { toast, toastError } from '../components/toast.js';
import { session } from '../core/session.js';
import { api } from '../services/api.js';
import { changePassword, passwordProblem, authMessage, refreshSession } from '../services/auth.js';

const detailFields = [
  { name: 'fullName', label: 'Full name', required: true, span: 6, maxlength: 100 },
  { name: 'organization', label: 'Organisation', required: true, span: 6, maxlength: 120 },
  { name: 'jobTitle', label: 'Your role', span: 6, maxlength: 80 },
  { name: 'phone', label: 'Phone', type: 'tel', span: 6, maxlength: 30 },
  { name: 'country', label: 'Country', span: 6, maxlength: 60 },
];
const pw = [
  { name: 'current', label: 'Current password', type: 'password', required: true, autocomplete: 'current-password' },
  { name: 'next', label: 'New password', type: 'password', required: true, autocomplete: 'new-password', span: 6, validate: (v) => passwordProblem(v, { email: session.email, name: session.name }) },
  { name: 'confirm', label: 'Repeat new password', type: 'password', required: true, autocomplete: 'new-password', span: 6, validate: (v, all) => (v !== all.next ? 'The passwords do not match.' : '') },
];

export default async function portalProfile({ el }) {
  const root = el.appendChild(document.createElement('div'));
  // Portals created before the checkbox existed are asked to agree the next time they save.
  const details = session.client?.terms?.accepted ? detailFields : [...detailFields, termsField];
  mount(root, html`
    ${pageHead({ title: 'My profile', icon: 'user-cog', lede: `Signed in as ${session.email}${session.verified ? '' : ' (email not confirmed yet)'}.` })}
    <div class="grid grid-2">
      ${card({ title: 'Your details', icon: 'id-card', body: html`<form novalidate data-details>${renderFields(details, { ...(session.client || {}), fullName: session.client?.fullName || session.name })}<div class="row mt"><button class="btn btn-primary" type="submit">${icon('save')}Save</button></div></form>` })}
      ${card({ title: 'Change password', icon: 'key-round', body: html`<div data-note></div><form novalidate data-pw>${renderFields(pw)}<div class="row mt"><button class="btn btn-primary" type="submit">${icon('save')}Update password</button></div></form>` })}
    </div>`);
  const f1 = $('[data-details]', root); const f2 = $('[data-pw]', root);
  f1.addEventListener('submit', (e) => {
    e.preventDefault();
    const { values, valid } = readForm(f1, details);
    if (!valid) return;
    busy($('button[type=submit]', f1), async () => { try { await api.post('/portal/profile', { ...values, consent: true }); await refreshSession(); toast('Saved.'); } catch (err) { toastError(err); } });
  });
  f2.addEventListener('submit', (e) => {
    e.preventDefault();
    const { values, valid } = readForm(f2, pw);
    if (!valid) return;
    busy($('button[type=submit]', f2), async () => {
      try { await changePassword(values.current, values.next); f2.reset(); toast('Password updated.'); } catch (err) { mount($('[data-note]', root), alert(authMessage(err), 'bad', 'circle-x')); }
    });
  });
}
