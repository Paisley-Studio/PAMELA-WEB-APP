// /admin/expressions: the Expressions page (copy, cover, video) with shortcuts to its photos and sponsors.
import { html, mount, $, busy } from '../core/dom.js';
import { icon, card, pageHead } from '../components/ui.js';
import { renderFields, readForm, bindForm } from '../components/form.js';
import { toast, toastError } from '../components/toast.js';
import * as db from '../services/db.js';
import { invalidate } from '../services/content.js';
import { SITE } from '../config/defaults.js';

const fields = [
  { name: 'eyebrow', label: 'Small heading', span: 6 }, { name: 'title', label: 'Title', span: 6 },
  { name: 'subtitle', label: 'Subtitle', maxlength: 200 },
  { name: 'text', label: 'About the series', type: 'textarea', rows: 4 },
  { name: 'club', label: 'HonourHer Expressions Club', type: 'textarea', rows: 5 },
  { name: 'cover', label: 'Feature photo', type: 'image' },
  { name: 'video', label: 'Video (optional)', type: 'file', kind: 'video', hint: 'Upload an MP4 (up to 95 MB) or paste a link to one. Leave empty to hide the video block.' },
  { name: 'photoCredit', label: 'Photo credit', span: 12 },
];

export default async function expressions({ el }) {
  const root = el.appendChild(document.createElement('div'));
  let saved = null;
  try { saved = await db.get('settings', 'site'); } catch { /* first run */ }
  const values = { ...SITE.expressions, ...(saved?.expressions || {}) };
  mount(root, html`
    ${pageHead({ title: 'Expressions', icon: 'heart-handshake', lede: 'The fireside chat series and the HonourHer Expressions Club (page: /expressions, plus a slider on the home page).', actions: html`<a class="btn" href="/expressions" target="_blank" rel="noopener">${icon('globe')}View page</a>` })}
    <div class="grid grid-side">
      ${card({ title: 'Page content', icon: 'pencil', body: html`<form novalidate>${renderFields(fields, values)}<div class="row mt"><button class="btn btn-primary" type="submit">${icon('save')}Save</button></div></form>` })}
      <div class="stack">
        ${card({ title: 'Photos', icon: 'images', body: html`<p class="small muted">Expressions photos live in the Gallery, album "Expressions fireside chats". Add, reorder or hide them there.</p><a class="btn btn-primary mt" href="/admin/gallery">${icon('images')}Manage photos</a>` })}
        ${card({ title: 'Sponsors & partners', icon: 'award', body: html`<p class="small muted">Organisations marked Sponsor or Partner are thanked on the Expressions page with their logos.</p><a class="btn btn-primary mt" href="/admin/partners">${icon('award')}Manage sponsors</a>` })}
        ${card({ title: 'Gatherings', icon: 'calendar-days', body: html`<p class="small muted">Add dated Expressions gatherings as Events so people can register.</p><a class="btn mt" href="/admin/events">${icon('calendar-days')}Events</a>` })}
      </div>
    </div>`);
  const form = $('form', root);
  bindForm(form, fields);
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const { values: v, valid } = readForm(form, fields);
    if (!valid) return;
    busy($('button[type=submit]', form), async () => {
      try { await db.save('settings', 'site', { expressions: { ...values, ...v } }, 'Updated the Expressions page'); invalidate(); toast('Saved. Live on the website.'); } catch (err) { toastError(err); }
    });
  });
}
