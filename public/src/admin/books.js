// /admin/books: books for sale (shown at /books and on the home page).
import { html } from '../core/dom.js';
import { crudPage, slugify, thumb, showField, orderField } from './crud.js';
import { BOOKS } from '../config/defaults.js';

export default async function books({ el }) {
  return crudPage(el, {
    collection: 'books', title: 'Books', icon: 'book-open', noun: 'book', publicHref: '/books', seed: BOOKS,
    lede: 'Books by Pamela. The "Buy" button opens your Stripe (or any https) checkout link. The free eBook is set in Content → Newsletter & eBook.',
    columns: [{ label: 'Book', render: (r) => html`<div class="row">${thumb(r.cover, 'book-open')}<div><b>${r.title}</b><div class="tiny muted">${r.subtitle || ''}</div></div></div>` }, { label: 'Price', render: (r) => r.price || '-' }],
    defaults: { active: true, author: 'Pamela M. Robinson', order: 10 },
    toForm: (r) => ({ ...r, features: r.features || [] }),
    idFor: (v) => slugify(v.title),
    fields: () => [
      { name: 'title', label: 'Title', required: true, span: 6 }, { name: 'subtitle', label: 'Subtitle', span: 6 },
      { name: 'author', label: 'Author', span: 6 }, { name: 'price', label: 'Price label (optional)', span: 6, placeholder: '$19.99' },
      { name: 'buyUrl', label: 'Buy link', placeholder: 'https://buy.stripe.com/…' },
      { name: 'summary', label: 'Description', type: 'textarea', rows: 4, required: true },
      { name: 'features', label: 'Highlights', type: 'lines', fields: [{ name: 'icon', label: 'Icon', width: '140px', default: 'book-open' }, { name: 'value', label: 'Value', width: '140px' }, { name: 'label', label: 'Label' }], addLabel: 'Add highlight', startEmpty: true },
      { name: 'badges', label: 'Badges (comma separated)', type: 'tags' },
      { name: 'cover', label: 'Cover image', type: 'image' },
      { name: 'featured', label: 'Feature on the home page', type: 'checkbox', span: 4 }, { ...showField, span: 4 }, { ...orderField, span: 4 },
    ],
    toDoc: (v, row) => ({ title: v.title, slug: row?.slug || slugify(v.title), subtitle: v.subtitle || '', author: v.author || '', price: v.price || '', buyUrl: v.buyUrl || '', summary: v.summary, features: v.features || [], badges: v.badges || [], cover: v.cover || '', featured: v.featured, active: v.active, order: Number(v.order ?? 10) }),
  });
}
