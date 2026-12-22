// /contact: "Work with Fusion Force", the booking request form (stored in Firestore by the Worker).
import { html, mount, $, busy } from '../core/dom.js';
import { icon, alert } from '../components/ui.js';
import { renderFields, readForm } from '../components/form.js';
import { termsField } from '../components/terms.js';
import { sitePage, pageHero, faqList } from './layout.js';
import { api } from '../services/api.js';
import { available } from '../services/env.js';
import { ENGAGEMENTS } from '../config/defaults.js';
import { telHref } from '../services/content.js';
import { today, addDays } from '../core/format.js';
import { isClient } from '../core/session.js';

const fields = (services) => [
  { name: 'fullName', label: 'Your full name', required: true, span: 6, autocomplete: 'name', maxlength: 100 },
  { name: 'email', label: 'Work email', type: 'email', required: true, span: 6, autocomplete: 'email', maxlength: 120 },
  { name: 'organization', label: 'Organisation', required: true, span: 6, autocomplete: 'organization', maxlength: 120 },
  { name: 'phone', label: 'Phone (optional)', type: 'tel', span: 6, autocomplete: 'tel', maxlength: 30 },
  { name: 'eventType', label: 'Engagement type', type: 'select', required: true, span: 6, options: ENGAGEMENTS },
  { name: 'topic', label: 'Topic of interest (optional)', type: 'select', span: 6, options: services.map((s) => [s.slug || s.id, s.name]) },
  { name: 'eventDate', label: 'Event date (if known)', type: 'date', span: 4, min: addDays(today(), 1) },
  { name: 'audience', label: 'Audience size', type: 'select', span: 4, options: [['under-50', 'Under 50'], ['50-200', '50 – 200'], ['200-500', '200 – 500'], ['500+', '500+']] },
  { name: 'format', label: 'Format', type: 'select', span: 4, options: [['in-person', 'In person'], ['virtual', 'Virtual'], ['hybrid', 'Hybrid'], ['undecided', 'Not sure yet']] },
  { name: 'details', label: 'Tell us about your event', type: 'textarea', rows: 5, required: true, maxlength: 3000, placeholder: 'Theme, location, audience and the outcome you hope for…' },
  { name: 'consent', label: 'I agree that Fusion Force may contact me about this request.', type: 'checkbox', required: true },
  termsField,
];

export default async function contact({ el, path, query }) {
  let list = [];
  const page = await sitePage(el, path, (c) => {
    const { site } = c;
    list = fields(c.services);
    return html`
      ${pageHero({ eyebrow: 'Book Pamela · The Confidence Architect', title: 'Work with Fusion Force', text: 'Whether you need to elevate your team or you need a speaker who engages and transforms, start here. Pamela replies within 24 hours.', crumbs: [[null, 'Contact']] })}
      <section class="site-sec" style="padding-top:20px">
        <div class="site-wrap contact-grid">
          <div class="form-card reveal-left" data-card>
            <h2>Booking request</h2>
            <p class="lede">Share a few details and Pamela will be in touch personally.</p>
            <div data-note>${available ? '' : alert(html`Online requests open once the site is connected. Meanwhile email <a href="mailto:${site.email}">${site.email}</a>.`, 'warn')}</div>
            <form novalidate>
              ${renderFields(list, { eventType: ENGAGEMENTS.some(([v]) => v === query.type) ? query.type : (c.services.some((s) => (s.slug || s.id) === query.type) ? 'keynote' : ''), topic: query.type || '', format: 'in-person', details: (() => {
                const prog = c.programs.find((p) => (p.slug || p.id) === query.program);
                if (prog) return `We're interested in the ${prog.name} programme for our team.\n\n`;
                if (query.topic === 'expressions') return 'I would like to join the HonourHer Expressions Club / attend the next Expressions gathering.\n\n';
                if (query.topic === 'sponsorship') return 'We are interested in sponsoring an Expressions gathering.\n\n';
                return '';
              })() })}
              <input class="hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
              <button class="pill pill-shine" type="submit" style="margin-top:18px;width:100%">${icon('send')}Send booking request</button>
            </form>
          </div>
          <div class="contact-cards reveal-right">
            <div class="connect-card">
              <h3>${icon('heart-handshake')}Connect with us</h3>
              <div class="cc-row">${icon('calendar-check')}<div><b>Quick booking</b><span>Select your preferred engagement type</span></div></div>
              <div class="cc-row">${icon('video')}<div><b>Virtual or in person</b><span>Flexible delivery options</span></div></div>
              <div class="cc-row">${icon('map-pin')}<div><b>Mailing address</b><span>${(site.addressLines || [site.address]).map((l, i) => html`${i ? html`<br>` : ''}${l}`)}</span></div></div>
            </div>
            <a class="c-card" href="mailto:${site.email}"><span class="q-icon">${icon('mail')}</span><div><b>${site.email}</b><span>${site.responseTime}</span></div></a>
            ${site.phone ? html`<a class="c-card" href="${telHref(site.phone)}"><span class="q-icon">${icon('phone')}</span><div><b>${site.phone}</b><span>Mobile · ${site.workingDays}</span></div></a>` : ''}
            <div class="c-card"><span class="q-icon">${icon('globe')}</span><div><b>${site.serving}</b><span>International speaker</span></div></div>
          </div>
        </div>
      </section>
      <section class="site-sec tint"><div class="site-wrap"><div class="sec-head reveal"><span class="eyebrow">Questions</span><h2>Before You Book</h2></div>${faqList(c.faqs)}</div></section>`;
  });

  const card = $('[data-card]', page.root);
  const form = $('form', card);
  const note = $('[data-note]', card);
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const { values, valid } = readForm(form, list);
    if (!valid || !available) return;
    if (form.website.value) return;
    busy($('button[type=submit]', form), async () => {
      try {
        const r = await api.post('/requests', values); // signed-in clients: linked to their portal by the Worker
        mount(card, html`<div class="success">
          <svg viewBox="0 0 52 52"><circle cx="26" cy="26" r="24"/><path d="M15 27l7 7 15-16"/></svg>
          <h3>Booking request received!</h3>
          <p>Thank you, ${values.fullName.split(' ')[0]}. Pamela will review your details and get back to you at <b>${values.email}</b> within 24 hours.</p>
          <span class="ref-code">${r.ref}</span><p class="small">Your reference: keep it for any follow-up.</p>
          <div class="done-actions">${isClient() ? html`<a class="pill" href="/portal/requests">${icon('layout-dashboard')}Track it in my portal</a>` : html`<a class="pill" href="/register?email=${encodeURIComponent(values.email)}">${icon('user-plus')}Create a client portal to track it</a>`}<a class="pill pill-outline" href="/">Back home</a></div>
        </div>`);
        card.scrollIntoView({ behavior: 'smooth', block: 'center' });
      } catch (err) { mount(note, alert(err.message, 'bad', 'circle-x')); }
    });
  });
  return page.cleanup;
}
