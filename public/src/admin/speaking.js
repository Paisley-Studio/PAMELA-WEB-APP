// /admin/speaking: speaking, training and support offerings (shown at /speaking).
import { html } from '../core/dom.js';
import { icon } from '../components/ui.js';
import { crudPage, slugify, ICON_CHOICES, showField, orderField } from './crud.js';
import { SERVICES } from '../config/defaults.js';

export default async function speaking({ el }) {
  return crudPage(el, {
    collection: 'services', title: 'Speaking & training', icon: 'mic', noun: 'offering', publicHref: '/speaking', seed: SERVICES,
    lede: 'Keynotes, trainings and other offerings. Each gets its own page at /speaking/…',
    searchText: (r) => `${r.name} ${r.summary} ${(r.topics || []).join(' ')}`,
    columns: [
      { label: 'Offering', render: (r) => html`<div class="row"><span class="page-icon" style="width:32px;height:32px">${icon(r.icon || 'star')}</span><div><b>${r.name}</b><div class="tiny muted">/speaking/${r.slug || r.id}</div></div></div>` },
      { label: 'Topics', render: (r) => (r.topics || []).length },
      { label: 'Order', render: (r) => r.order ?? '-' },
    ],
    defaults: { active: true, featured: true, order: 10, icon: 'mic' },
    idFor: (v) => slugify(v.name),
    fields: () => [
      { name: 'name', label: 'Name', required: true, span: 8 },
      { name: 'icon', label: 'Icon', type: 'select', options: ICON_CHOICES, span: 4 },
      { name: 'summary', label: 'Summary (cards)', type: 'textarea', rows: 2, required: true, maxlength: 300 },
      { name: 'body', label: 'Full description', type: 'textarea', rows: 6, hint: 'Leave a blank line between paragraphs. **Heading** lines become headings.' },
      { name: 'topics', label: 'Topics (one per line)', type: 'list', rows: 5 },
      { name: 'featured', label: 'Show on the home page', type: 'checkbox', span: 6 },
      showField, orderField,
    ],
    toDoc: (v, row) => ({ name: v.name, slug: row?.slug || slugify(v.name), icon: v.icon || 'star', summary: v.summary, body: v.body || '', topics: v.topics || [], featured: v.featured, active: v.active, order: Number(v.order ?? 10) }),
  });
}
