// /admin/content: contact details, home hero, about, media outreach, newsletter & eBook,
// announcement bar and FAQs.
import { html, mount, $, busy } from '../core/dom.js';
import { icon, card, pageHead, tabs } from '../components/ui.js';
import { renderFields, readForm, bindForm } from '../components/form.js';
import { toast, toastError } from '../components/toast.js';
import * as db from '../services/db.js';
import { invalidate } from '../services/content.js';
import { SITE, FAQS } from '../config/defaults.js';
import { crudPage, ICON_CHOICES, showField, orderField } from './crud.js';
import { navigate } from '../core/router.js';

const SECTIONS = {
  contact: {
    title: 'Brand & contact details', icon: 'building-2',
    fields: [
      { name: 'name', label: 'Company name', required: true, span: 6 }, { name: 'person', label: 'Speaker name', required: true, span: 6 },
      { name: 'title', label: 'Title line', span: 6, placeholder: 'The Executive Identity Architect' }, { name: 'tagline', label: 'Tagline', span: 6 },
      { name: 'description', label: 'Description (footer, search engines)', type: 'textarea', rows: 2 },
      { name: 'email', label: 'Email', type: 'email', required: true, span: 6 }, { name: 'phone', label: 'Phone (optional)', span: 6 },
      { name: 'addressLines', label: 'Mailing address (one line per row)', type: 'list', rows: 3, span: 6 },
      { name: 'serving', label: 'Service area', span: 6 },
      { name: 'workingDays', label: 'Working days', span: 6 }, { name: 'responseTime', label: 'Response promise', span: 6 },
      { type: 'section', label: 'Social links' },
      { name: 'socials.youtube', label: 'YouTube channel', span: 12 },
      { name: 'socials.instagram', label: 'Instagram', span: 6 }, { name: 'socials.linkedin', label: 'LinkedIn', span: 6 },
      { name: 'socials.facebook', label: 'Facebook', span: 6 }, { name: 'socials.x', label: 'X (Twitter)', span: 6 },
      { type: 'section', label: 'Footer credit' },
      { name: 'poweredBy.name', label: 'Built and maintained by (footer name, links to /keypole)' },
    ],
  },
  seo: {
    title: 'Search engines & sharing (SEO)', icon: 'search',
    fields: [
      { type: 'static', content: 'Titles show in Google results and browser tabs (50–60 characters is ideal). Descriptions show under the title (140–160 characters). Leave a box empty to keep the built-in text. Changes reach Google the next time it visits.' },
      ...[['home', 'Home'], ['about', 'About'], ['speaking', 'Speaking'], ['events', 'Events'], ['expressions', 'Expressions'], ['books', 'Books'], ['media', 'Media'], ['newsletter', 'Newsletter'], ['contact', 'Contact']].flatMap(([k, l]) => [
        { type: 'section', label: l },
        { name: `seo.${k}.title`, label: 'Title', maxlength: 70, span: 12 },
        { name: `seo.${k}.description`, label: 'Description', type: 'textarea', rows: 2, maxlength: 170 },
      ]),
      { type: 'section', label: 'Verification' },
      { name: 'seo.googleVerification', label: 'Google Search Console verification code (content of the meta tag)', span: 6 },
      { name: 'seo.bingVerification', label: 'Bing Webmaster verification code', span: 6 },
    ],
  },
  home: {
    title: 'Home & about', icon: 'house',
    fields: [
      { type: 'section', label: 'Hero' },
      { name: 'hero.eyebrow', label: 'Small heading', span: 4 }, { name: 'hero.title', label: 'Title (first line)', span: 4 }, { name: 'hero.highlight', label: 'Title (blue second line)', span: 4 },
      { name: 'hero.text', label: 'Introduction', type: 'textarea', rows: 3 },
      { name: 'hero.portrait', label: 'Hero portrait (PNG or WebP with a transparent background; leave empty for the built-in photo)', type: 'image' },
      { name: 'stats', label: 'Hero numbers', type: 'lines', fields: [{ name: 'value', label: 'Number', type: 'number', width: '110px' }, { name: 'suffix', label: 'Suffix', width: '90px' }, { name: 'label', label: 'Label' }], addLabel: 'Add number' },
      { type: 'section', label: 'About' },
      { name: 'about.title', label: 'About title' },
      { name: 'about.intro', label: 'Introduction', type: 'textarea', rows: 3 },
      { name: 'about.text', label: 'Full story', type: 'textarea', rows: 10, hint: '**Heading** lines become headings, "• " lines bullets, blank lines split paragraphs.' },
      { name: 'about.bullets', label: 'Highlights (one per line)', type: 'list', rows: 4 },
      { name: 'about.photo', label: 'Main photo', type: 'image', span: 6 }, { name: 'about.photo2', label: 'Second photo', type: 'image', span: 6 },
    ],
  },
  media: {
    title: 'Media outreach band', icon: 'tv',
    fields: [
      { name: 'media.title', label: 'Small heading' },
      { name: 'media.text', label: 'Statement', type: 'textarea', rows: 3 },
      { name: 'media.sub', label: 'Second line', type: 'textarea', rows: 2 },
      { name: 'media.highlights', label: 'Numbers', type: 'lines', fields: [{ name: 'icon', label: 'Icon', type: 'select', options: ICON_CHOICES, width: '160px' }, { name: 'value', label: 'Number', type: 'number', width: '100px' }, { name: 'suffix', label: 'Suffix', width: '80px' }, { name: 'label', label: 'Label' }], addLabel: 'Add number' },
    ],
  },
  newsletter: {
    title: 'Newsletter & free eBook', icon: 'gift',
    fields: [
      { name: 'newsletter.title', label: 'Newsletter title', span: 6 }, { name: 'newsletter.subtitle', label: 'Subtitle', span: 6 },
      { name: 'newsletter.benefits', label: 'Benefits (one per line)', type: 'list', rows: 6 },
      { type: 'section', label: 'Free eBook (given on subscribe)' },
      { name: 'ebook.title', label: 'eBook title', span: 6 }, { name: 'ebook.subtitle', label: 'eBook subtitle', span: 6 },
      { name: 'ebook.text', label: 'Invitation text', type: 'textarea', rows: 2 },
      { name: 'ebook.cover', label: 'Cover', type: 'image' },
      { name: 'ebook.file', label: 'eBook PDF', type: 'file', hint: 'Upload the PDF in the picker. Subscribers get this download link straight after subscribing.' },
    ],
  },
  announce: {
    title: 'Announcement bar', icon: 'megaphone',
    fields: [
      { name: 'announcement.enabled', label: 'Show the announcement bar at the top of every page', type: 'checkbox' },
      { name: 'announcement.text', label: 'Message', placeholder: 'e.g. Own The Room Symposium: early-bird tickets now open', maxlength: 160 },
      { name: 'announcement.link', label: 'Link (optional)', placeholder: '/events/own-the-room-symposium' },
    ],
  },
};
const TABS = [['contact', 'Brand & contact'], ['home', 'Home & about'], ['media', 'Media band'], ['newsletter', 'Newsletter & eBook'], ['announce', 'Announcement'], ['seo', 'SEO'], ['faqs', 'FAQs']];

export default async function content({ el, query }) {
  const tab = TABS.some(([k]) => k === query.tab) ? query.tab : 'contact';
  const root = el.appendChild(document.createElement('div'));
  mount(root, html`
    ${pageHead({ title: 'Website content', icon: 'pencil', lede: 'Changes are live on the website from the next page load.', actions: html`<a class="btn" href="/" target="_blank" rel="noopener">${icon('globe')}Open website</a>` })}
    <div class="card card-flush" style="margin-bottom:14px"><div style="padding:0 12px">${tabs(TABS, tab)}</div></div>
    <div data-body></div>`);
  root.addEventListener('click', (e) => { const t = e.target.closest('[data-tab]'); if (t) navigate(`/admin/content?tab=${t.dataset.tab}`); });
  const body = $('[data-body]', root);

  if (tab === 'faqs') {
    return crudPage(body, {
      collection: 'faqs', title: 'FAQs', icon: 'messages-square', noun: 'question', size: '', seed: FAQS, publicHref: '/#faq',
      lede: 'Shown on the home, speaking and contact pages.', searchText: (r) => `${r.q} ${r.a}`,
      columns: [{ label: 'Question', render: (r) => html`<b>${r.q}</b><div class="tiny muted">${r.a.slice(0, 120)}${r.a.length > 120 ? '…' : ''}</div>` }, { label: 'Order', render: (r) => r.order ?? '-' }],
      defaults: { active: true, order: 20 },
      fields: () => [{ name: 'q', label: 'Question', required: true }, { name: 'a', label: 'Answer', type: 'textarea', rows: 4, required: true }, orderField, showField],
      toDoc: (v) => ({ q: v.q, a: v.a, order: Number(v.order ?? 20), active: v.active }),
    });
  }

  const section = SECTIONS[tab];
  let saved = null;
  try { saved = await db.get('settings', 'site'); } catch { /* first run */ }
  const site = { ...SITE, ...(saved || {}) };
  ['hero', 'about', 'media', 'newsletter', 'ebook', 'socials', 'announcement', 'poweredBy', 'seo', 'expressions'].forEach((k) => { site[k] = { ...SITE[k], ...((saved || {})[k] || {}) }; });
  mount(body, card({ title: section.title, icon: section.icon, body: html`<form novalidate>${renderFields(section.fields, site)}<div class="row mt"><button class="btn btn-primary" type="submit">${icon('save')}Save</button></div></form>` }));
  const form = $('form', body);
  bindForm(form, section.fields);
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const { values, valid } = readForm(form, section.fields);
    if (!valid) return;
    const num = (list) => (list || []).map((s) => ({ ...s, value: Number(s.value) || 0, suffix: s.suffix || '' }));
    if (values.stats) values.stats = num(values.stats);
    if (values.media?.highlights) values.media.highlights = num(values.media.highlights);
    // Nested groups are saved whole so other fields in the same group keep their values.
    ['hero', 'about', 'media', 'newsletter', 'ebook', 'socials', 'announcement', 'poweredBy', 'seo', 'expressions'].forEach((k) => { if (values[k]) values[k] = { ...site[k], ...values[k] }; });
    busy($('button[type=submit]', form), async () => {
      try { await db.save('settings', 'site', values, `Updated website content: ${section.title}`); invalidate(); toast('Saved. Live on the website.'); } catch (err) { toastError(err); }
    });
  });
  return undefined;
}
