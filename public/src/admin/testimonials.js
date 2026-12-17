// /admin/testimonials: client testimonials (home, about and speaking pages).
import { html } from '../core/dom.js';
import { crudPage, showField, orderField } from './crud.js';
import { avatar } from '../components/ui.js';
import { TESTIMONIALS } from '../config/defaults.js';

export default async function testimonials({ el }) {
  return crudPage(el, {
    collection: 'testimonials', title: 'Testimonials', icon: 'quote', noun: 'testimonial', publicHref: '/#testimonials', seed: TESTIMONIALS, size: '',
    searchText: (r) => `${r.name} ${r.company} ${r.quote}`,
    columns: [
      { label: 'Client', render: (r) => html`<div class="row">${avatar(r.name, '', r.photo)}<div><b>${r.name}</b><div class="tiny muted">${[r.role, r.company].filter(Boolean).join(' · ')}</div></div></div>` },
      { label: 'Quote', render: (r) => html`<span class="small">${r.quote.slice(0, 90)}${r.quote.length > 90 ? '…' : ''}</span>` },
    ],
    defaults: { active: true, order: 10 },
    fields: () => [
      { name: 'name', label: 'Name or title', required: true, span: 6 }, { name: 'role', label: 'Role (optional)', span: 6 },
      { name: 'company', label: 'Organisation', span: 12 },
      { name: 'quote', label: 'Testimonial', type: 'textarea', rows: 4, required: true, maxlength: 600 },
      { name: 'photo', label: 'Photo (optional)', type: 'image' },
      showField, orderField,
    ],
    toDoc: (v) => ({ name: v.name, role: v.role || '', company: v.company || '', quote: v.quote, photo: v.photo || '', active: v.active, order: Number(v.order ?? 10) }),
  });
}
