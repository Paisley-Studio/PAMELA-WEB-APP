// /setup: one-time creation of the first administrator (needs BOOTSTRAP_SECRET on the Worker).
// Also seeds Pamela's content (settings, services, events, books, testimonials, press, gallery, FAQs).
import { html, mount, $, busy } from '../core/dom.js';
import { icon, alert } from '../components/ui.js';
import { renderFields, readForm } from '../components/form.js';
import { toast } from '../components/toast.js';
import { signIn, authMessage, passwordProblem } from '../services/auth.js';
import { api } from '../services/api.js';
import { invalidate } from '../services/content.js';
import { gate } from './gate.js';

const fields = [
  { name: 'secret', label: 'Setup secret', type: 'password', required: true, hint: 'The BOOTSTRAP_SECRET configured on Cloudflare.' },
  { name: 'fullName', label: 'Your full name', required: true, autocomplete: 'name' },
  { name: 'email', label: 'Email address', type: 'email', required: true, autocomplete: 'username' },
  { name: 'password', label: 'Password', type: 'password', required: true, autocomplete: 'new-password', maxlength: 128, hint: 'At least 10 characters with upper and lower case, a number and a symbol.', validate: (v, all) => passwordProblem(v, { email: all.email, name: all.fullName }) },
];

export default async function setup({ el, navigate }) {
  document.title = 'Set up · Fusion Force';
  mount(el, gate({
    headline: 'Set up Pamela\'s website.',
    copy: 'Create the first administrator. Pamela\'s services, events, books, testimonials, press features and FAQs are loaded automatically and can be edited afterwards.',
    title: 'First-time setup', lede: 'This can only be done once.',
    body: html`<div data-note></div><form novalidate class="stack mt">${renderFields(fields)}<button class="btn btn-primary btn-lg btn-block" type="submit">${icon('shield-check')}Create administrator</button></form>`,
  }));
  const note = $('[data-note]', el);
  try {
    const s = await api.get('/setup/status');
    if (s.disabled) {
      // Locked by an administrator (Admin → Site security): no form at all.
      $('form', el).remove();
      mount(note, alert(html`This page is not available. <a href="/">Back to the website</a>`, 'warn', 'lock'));
      return;
    }
    if (s.bootstrapped) mount(note, alert(html`Setup is already complete. <a href="/admin/signin">Sign in</a>.`, 'info'));
  } catch (e) { mount(note, alert(e.message, 'warn')); }

  const form = $('form', el);
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const { values, valid } = readForm(form, fields);
    if (!valid) return;
    busy($('button[type=submit]', form), async () => {
      try {
        await api.post('/setup/bootstrap', values);
        await signIn(values.email, values.password);
        invalidate();
        toast('Website set up. Welcome!');
        navigate('/admin', { replace: true });
      } catch (err) { mount(note, alert(err.code ? authMessage(err) : err.message, 'bad', 'circle-x')); }
    });
  });
}
