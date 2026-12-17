// /admin/insights: articles "From Pamela's Desk" (shown at /insights and on the home page).
import { html } from '../core/dom.js';
import { badge } from '../components/ui.js';
import { crudPage, thumb } from './crud.js';
import { fmtDate, millis } from '../core/format.js';
import { serverTimestamp } from '../services/db.js';

export default async function insights({ el }) {
  return crudPage(el, {
    collection: 'posts', title: 'Insights', icon: 'newspaper', noun: 'article', publicHref: '/insights',
    lede: 'Articles stay private as drafts until you tick "Published".',
    sort: (a, b) => millis(b.publishedAt || b.updatedAt) - millis(a.publishedAt || a.updatedAt),
    searchText: (r) => `${r.title} ${r.summary} ${r.category}`,
    columns: [
      { label: 'Article', render: (r) => html`<div class="row">${thumb(r.cover, 'feather')}<div><b>${r.title}</b><div class="tiny muted">${r.category || 'Insight'}</div></div></div>` },
      { label: 'Status', render: (r) => (r.published ? badge('Published', 'ok') : badge('Draft', 'warn')) },
      { label: 'Date', render: (r) => (r.publishedAt ? fmtDate(r.publishedAt) : '-') },
    ],
    defaults: { category: 'Leadership', published: false },
    size: 'xl',
    fields: () => [
      { name: 'title', label: 'Title', required: true, span: 8 },
      { name: 'category', label: 'Category', span: 4, placeholder: 'Leadership, Faith, Hospitality…' },
      { name: 'summary', label: 'Summary (cards and search engines)', type: 'textarea', rows: 2, required: true, maxlength: 240 },
      { name: 'body', label: 'Article', type: 'textarea', rows: 14, hint: 'Leave a blank line between paragraphs. **Heading** lines become headings; "• " lines become bullets.' },
      { name: 'cover', label: 'Cover image', type: 'image' },
      { name: 'published', label: 'Published (visible on the website)', type: 'checkbox' },
    ],
    toDoc: (v, row) => ({
      title: v.title, category: v.category || '', summary: v.summary, body: v.body || '', cover: v.cover || '', published: v.published,
      ...(v.published && !row?.publishedAt ? { publishedAt: serverTimestamp() } : {}),
    }),
  });
}
