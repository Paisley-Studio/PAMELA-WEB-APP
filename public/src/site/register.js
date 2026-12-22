// /register: clients create their portal (account with email + password or Google → profile).
// Booking requests sent earlier with the same
// (verified) email are linked to the portal automatically.
import { html, mount, $, busy } from '../core/dom.js';
import { icon, alert } from '../components/ui.js';
import { renderFields, readForm } from '../components/form.js';
import { termsField } from '../components/terms.js';
import { toast } from '../components/toast.js';
import { createAccount, authMessage, passwordProblem, refreshSession, signOutUser } from '../services/auth.js';
import { available } from '../services/firebase.js';
import { session, isClient, isStaff } from '../core/session.js';
import { api } from '../services/api.js';
import * as db from '../services/db.js';
import { gate } from './gate.js';
import { googleBlock, bindGoogle } from './google.js';

const accountFields = [
  { name: 'fullName', label: 'Your full name', required: true, autocomplete: 'name', maxlength: 100 },
  { name: 'email', label: 'Work email', type: 'email', required: true, autocomplete: 'email', maxlength: 120 },
  { name: 'password', label: 'Choose a password', type: 'password', required: true, autocomplete: 'new-password', maxlength: 128, hint: '10+ characters with upper and lower case, a number and a symbol.', validate: (v, all) => passwordProblem(v, { email: all.email, name: all.fullName }) },
];
const profileFields = [
  { name: 'organization', label: 'Organisation', required: true, span: 6, autocomplete: 'organization', maxlength: 120 },
  { name: 'jobTitle', label: 'Your role (optional)', span: 6, maxlength: 80 },
  { name: 'phone', label: 'Phone (optional)', type: 'tel', span: 6, autocomplete: 'tel', maxlength: 30 },
  { name: 'country', label: 'Country (optional)', span: 6, autocomplete: 'country-name', maxlength: 60 },
  { name: 'consent', label: 'I agree that Fusion Force may contact me about my engagements.', type: 'checkbox', required: true },
  termsField,
];

export default async function register({ el, query, navigate }) {
  document.title = 'Create your client portal · Fusion Force';
  if (isStaff()) { navigate('/admin', { replace: true }); return; }
  if (isClient()) { navigate('/portal', { replace: true }); return; }
  const profileStep = Boolean(session.user);
  const fields = profileStep ? profileFields : [...accountFields, ...profileFields];
  mount(el, gate({
    headline: 'Work with Pamela, beautifully organised.',
    copy: 'Your private portal keeps every request, conversation and event resource with Fusion Force together.',
    points: [['calendar-check', 'Follow each request from enquiry to booked'], ['messages-square', 'Message the team privately'], ['folder-open', 'Download agendas, slides and materials'], ['lock', 'Only you and the Fusion Force team can see it']],
    title: profileStep ? 'Complete your portal' : 'Create your client portal',
    lede: profileStep ? 'A few details about your organisation.' : 'It takes about a minute.',
    body: html`
      <div data-note>${!available ? alert('Registration opens once the site is connected to Firebase.', 'warn') : ''}</div>
      ${profileStep ? '' : googleBlock('Sign up with Google')}
      <form novalidate class="stack mt">
        ${renderFields(fields, { email: query.email || session.email || '', fullName: session.name || '' })}
        <button class="btn btn-primary btn-lg btn-block" type="submit">${icon('user-plus')}${profileStep ? 'Open my portal' : 'Create my portal'}</button>
      </form>
      <div class="gate-switch">Already have a portal? <a href="/signin">Sign in</a> · <a href="/terms" target="_blank" rel="noopener">Terms</a> · <a href="/privacy" target="_blank" rel="noopener">Privacy</a></div>`,
  }));
  const note = $('[data-note]', el);
  const form = $('form', el);
  // Attached before the registration check below, so a quick click never submits the form unhandled.
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const { values, valid } = readForm(form, fields);
    if (!valid || !available) return;
    busy($('button[type=submit]', form), async () => {
      try {
        if (!session.user) await createAccount(values.email, values.password);
        const r = await api.post('/portal/profile', { fullName: values.fullName || session.name, organization: values.organization, jobTitle: values.jobTitle, phone: values.phone, country: values.country, consent: values.consent, terms: values.terms });
        await refreshSession();
        toast(r.linked ? `Welcome! ${r.linked} earlier request${r.linked === 1 ? ' was' : 's were'} added to your portal.` : 'Welcome to your portal!');
        navigate('/portal', { replace: true });
      } catch (err) { mount(note, alert(err.code ? authMessage(err) : err.message, 'bad', 'circle-x')); }
    });
  });
  if (available) {
    const sec = await db.get('settings', 'security').catch(() => null);
    if (sec?.registrationDisabled) {
      form.remove();
      $('.g-block', el)?.remove();
      if (session.user) signOutUser().catch(() => {}); // e.g. a new Google account with no portal
      mount(note, alert(html`New client portals are not being created at the moment. Already have one? <a href="/signin">Sign in</a>. Need help? <a href="/contact">Contact us</a>.`, 'warn', 'lock'));
      return;
    }
  }
  // Google: existing clients go straight to their portal; new people continue to the profile step.
  if (available) bindGoogle(el, note, (to) => navigate(to || '/portal', { replace: true }));
}
