// /admin/events: symposiums, fireside chats and other events (shown at /events).
import { html } from '../core/dom.js';
import { crudPage, slugify, thumb, showField, orderField } from './crud.js';
import { EVENTS } from '../config/defaults.js';
import { eventDate } from '../services/content.js';
import { badge } from '../components/ui.js';

export default async function events({ el }) {
  return crudPage(el, {
    collection: 'events', title: 'Events', icon: 'calendar-days', noun: 'event', publicHref: '/events', seed: EVENTS,
    lede: 'Upcoming events show a countdown and a "Register" button; past events move to the archive automatically.',
    sort: (a, b) => String(b.date || '9999').localeCompare(String(a.date || '9999')),
    searchText: (r) => `${r.title} ${r.venue} ${r.city}`,
    columns: [
      { label: 'Event', render: (r) => html`<div class="row">${thumb(r.image, 'calendar-days')}<div><b>${r.title}</b><div class="tiny muted">${r.venue}${r.city ? `, ${r.city}` : ''}</div></div></div>` },
      { label: 'Date', render: (r) => { const d = eventDate(r.date); return d ? html`${d.long} ${d.past ? badge('Past', 'mute') : badge('Upcoming', 'info')}` : 'Series'; } },
    ],
    defaults: { active: true, order: 10 },
    idFor: (v) => slugify(v.title),
    size: 'xl',
    fields: () => [
      { name: 'title', label: 'Title', required: true, span: 6 },
      { name: 'subtitle', label: 'Subtitle', span: 6 },
      { name: 'date', label: 'Date (empty for a series)', type: 'date', span: 3 },
      { name: 'time', label: 'Time', span: 3, placeholder: '9:00 AM – 12:30 PM ET' },
      { name: 'venue', label: 'Venue', required: true, span: 3 },
      { name: 'city', label: 'City', span: 3 },
      { name: 'registerUrl', label: 'Registration link (Eventbrite…)', span: 12, placeholder: 'https://' },
      { name: 'summary', label: 'Summary (cards)', type: 'textarea', rows: 2, required: true, maxlength: 400 },
      { name: 'quote', label: 'Highlight quote (optional)', maxlength: 300 },
      { name: 'body', label: 'Full description', type: 'textarea', rows: 7, hint: 'Leave a blank line between paragraphs.' },
      { name: 'tags', label: 'Tags (comma separated)', type: 'tags' },
      { name: 'image', label: 'Flyer or photo', type: 'image' },
      { name: 'featured', label: 'Feature on the home page', type: 'checkbox', span: 4 },
      { ...showField, span: 4 }, { ...orderField, span: 4 },
    ],
    toDoc: (v, row) => ({ title: v.title, slug: row?.slug || slugify(v.title), subtitle: v.subtitle || '', date: v.date || '', time: v.time || '', venue: v.venue, city: v.city || '', registerUrl: v.registerUrl || '', summary: v.summary, quote: v.quote || '', body: v.body || '', tags: v.tags || [], image: v.image || '', featured: v.featured, active: v.active, order: Number(v.order ?? 10) }),
  });
}
