// /admin/newsletters: the newsletter archive at /newsletter (cover + PDF per issue).
import { html } from '../core/dom.js';
import { crudPage, thumb, showField, orderField, slugify } from './crud.js';
import { NEWSLETTERS } from '../config/defaults.js';

export default async function newsletters({ el }) {
  return crudPage(el, {
    collection: 'newsletters', title: 'Newsletter issues', icon: 'newspaper', noun: 'issue', publicHref: '/newsletter', seed: NEWSLETTERS, size: '',
    lede: 'Each monthly issue: upload the PDF and a cover image. The newest issue (lowest order) is listed first.',
    sort: (a, b) => String(b.month || '').localeCompare(String(a.month || '')),
    columns: [{ label: 'Issue', render: (r) => html`<div class="row">${thumb(r.cover, 'newspaper')}<div><b>${r.title}</b><div class="tiny muted">${r.month || ''}</div></div></div>` }],
    defaults: { active: true, order: 10 },
    idFor: (v) => slugify(v.month || v.title),
    fields: () => [{ name: 'title', label: 'Headline', required: true, span: 8 }, { name: 'month', label: 'Month', type: 'month', required: true, span: 4 }, { name: 'summary', label: 'What is inside', type: 'textarea', rows: 3, maxlength: 400 }, { name: 'pdf', label: 'Newsletter PDF', type: 'file', required: true }, { name: 'cover', label: 'Cover image', type: 'image' }, showField, orderField],
    toDoc: (v) => ({ title: v.title, month: v.month, summary: v.summary || '', pdf: v.pdf, cover: v.cover || '', active: v.active, order: Number(v.order ?? 10) }),
  });
}
