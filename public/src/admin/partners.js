// /admin/partners: clients, sponsors, partners and affiliations (logo strips on home, speaking,
// Expressions and testimonials pages).
import { html } from '../core/dom.js';
import { badge } from '../components/ui.js';
import { crudPage, thumb, showField, orderField } from './crud.js';
import { PARTNERS } from '../config/defaults.js';

const KINDS = [['client', 'Client'], ['sponsor', 'Sponsor (shown on Expressions)'], ['partner', 'Partner (shown on Expressions)'], ['affiliation', 'Affiliation (speaker bureau, association)']];

export default async function partners({ el }) {
  return crudPage(el, {
    collection: 'partners', title: 'Partners & sponsors', icon: 'award', noun: 'partner', publicHref: '/expressions', seed: PARTNERS, size: '',
    lede: 'Upload logos (PNG with a transparent background looks best). Without a logo the name is shown in a styled tile.',
    searchText: (r) => `${r.name} ${r.kind} ${r.note}`,
    columns: [{ label: 'Organisation', render: (r) => html`<div class="row">${thumb(r.logo, 'award')}<div><b>${r.name}</b><div class="tiny muted">${r.note || ''}</div></div></div>` }, { label: 'Type', render: (r) => badge((KINDS.find(([k]) => k === r.kind) || [, r.kind])[1].split(' (')[0], r.kind === 'sponsor' ? 'warn' : r.kind === 'client' ? 'info' : 'mute') }, { label: 'Order', render: (r) => r.order ?? '-' }],
    defaults: { active: true, kind: 'client', order: 20 },
    fields: () => [{ name: 'name', label: 'Name', required: true, span: 6 }, { name: 'kind', label: 'Type', type: 'select', options: KINDS, required: true, span: 6 }, { name: 'note', label: 'Short note (optional)', span: 6, placeholder: 'e.g. Saint Lucia, Host partner' }, { name: 'url', label: 'Website (optional)', span: 6, placeholder: 'https://' }, { name: 'logo', label: 'Logo', type: 'image' }, showField, orderField],
    toDoc: (v) => ({ name: v.name, kind: v.kind, note: v.note || '', url: v.url || '', logo: v.logo || '', active: v.active, order: Number(v.order ?? 20) }),
  });
}
