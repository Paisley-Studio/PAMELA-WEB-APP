// /signin         clients: their portal (requests, messages, resources). Email + password, or Google.
// /admin/signin   the Fusion Force team (email + password only; accounts are created by an administrator).
import { html, mount, $, busy } from '../core/dom.js';
import { icon, alert } from '../components/ui.js';
import { renderFields, readForm, formModal } from '../components/form.js';
import { toast } from '../components/toast.js';
import { signIn, signOutUser, resetPassword, authMessage } from '../services/auth.js';
import { available } from '../services/firebase.js';
import { session, isStaff, isClient } from '../core/session.js';
import { api } from '../services/api.js';
import { gate } from './gate.js';
import { googleBlock, bindGoogle } from './google.js';

const safeNext = (next, team) => (typeof next === 'string' && (team ? /^\/admin[\w\-/?=&.%]*$/ : /^\/(?!\/)[\w\-/?=&.%]*$/).test(next) ? next : '');

export default async function signin({ el, query, navigate, path }) {
  const team = path.startsWith('/admin');
  document.title = `${team ? 'Team sign-in' : 'Client portal sign-in'} · Fusion Force`;
  const fields = [
    { name: 'email', label: 'Email address', type: 'email', required: true, autocomplete: team ? 'username' : 'email', maxlength: 120 },
    { name: 'password', label: 'Password', type: 'password', required: true, autocomplete: 'current-password', maxlength: 128 },
    ...(team ? [] : [{ name: 'remember', label: 'Keep me signed in on this device', type: 'checkbox' }]),
  ];
  mount(el, gate({
    headline: team ? 'Your website, beautifully managed.' : 'Your engagement, all in one place.',
    copy: team ? 'Booking requests, clients, messages, analytics and every word on the website, in one calm place.'
      : 'Follow your booking requests, message Pamela\'s team privately and download the materials shared with you.',
    points: team ? [['calendar-heart', 'Answer booking requests'], ['messages-square', 'Message clients'], ['chart-column', 'See who is visiting'], ['shield-check', 'Signs out after 30 minutes idle']]
      : [['calendar-check', 'Track every request'], ['messages-square', 'Private messages with the team'], ['folder-open', 'Event materials & resources'], ['shield-check', 'Secure, private portal']],
    title: team ? 'Team sign-in' : 'Sign in to your portal',
    lede: team ? 'Use the account your administrator created for you.' : 'New here? Create your client portal in a minute.',
    body: html`
      <div data-note>${query.reason === 'idle' ? alert('You were signed out after 30 minutes without activity.', 'warn', 'timer') : ''}${!available ? alert('Sign-in is not available until the site is connected to Firebase.', 'warn') : ''}</div>
      ${team ? '' : googleBlock()}
      <form novalidate class="stack mt">
        ${renderFields(fields, { email: query.email || '', remember: true })}
        <button class="btn btn-primary btn-lg btn-block" type="submit">${icon('log-in')}Sign in</button>
      </form>
      ${team ? html`<p class="gate-switch">${icon('shield-check')}Use the email and password your administrator gave you. Forgotten it? Ask your administrator to reset your account.</p>`
        : html`<div class="gate-switch"><button class="btn btn-sm btn-ghost" data-reset>Forgot password?</button><a class="btn btn-sm btn-ghost" href="/register">${icon('user-plus')}Create a client portal</a></div>`}`,
  }));

  const note = $('[data-note]', el);
  const form = $('form', el);
  if (team && available) {
    api.get('/setup/status').then((s) => { if (!s.bootstrapped && !s.disabled) mount(note, alert(html`This site has not been set up yet. <a href="/setup">Create the first administrator</a>.`, 'info')); }).catch(() => {});
  }

  if (!team && available) bindGoogle(el, note, (to) => { if (!to) toast(`Welcome${session.name ? `, ${session.name.split(' ')[0]}` : ''}.`); navigate(to || safeNext(query.next, false) || '/portal', { replace: true }); });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const { values, valid } = readForm(form, fields);
    if (!valid || !available) return;
    busy($('button[type=submit]', form), async () => {
      try {
        await signIn(values.email, values.password, !team && values.remember);
        if (team && !isStaff()) { await signOutUser(); throw Object.assign(new Error('This entrance is for the Fusion Force team. Clients sign in at /signin.'), { code: 'wrong-door' }); }
        if (!team && isStaff()) { navigate('/admin', { replace: true }); return; }
        if (!team && !isClient()) { navigate('/register?step=profile', { replace: true }); return; }
        toast(`Welcome${session.name ? `, ${session.name.split(' ')[0]}` : ''}.`);
        navigate(safeNext(query.next, team) || (team ? '/admin' : '/portal'), { replace: true });
      } catch (err) { $('[data-field="password"]', form).value = ''; mount(note, alert(authMessage(err), 'bad', 'circle-x')); }
    });
  });

  // Password reset is for clients only: team passwords are managed by the administrator.
  $('[data-reset]', el)?.addEventListener('click', () => formModal({
    title: 'Reset your password', size: 'sm', submitLabel: 'Send reset link',
    intro: html`<p class="muted">We will email you a link to choose a new password.</p>`,
    fields: [{ name: 'email', label: 'Email address', type: 'email', required: true, autocomplete: 'email' }],
    values: { email: $('[data-field="email"]', form).value },
    onSubmit: async (v) => {
      try { await resetPassword(v.email); } catch (err) { if (/too-many-requests/.test(err.code || '')) throw new Error(authMessage(err)); }
      toast('If that email has an account, a reset link is on its way.', 'info');
    },
  }));
}
