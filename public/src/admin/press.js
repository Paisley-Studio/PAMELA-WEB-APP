// /admin/press: TV, radio and podcast features (home and /media).
import { html } from '../core/dom.js';
import { icon } from '../components/ui.js';
import { crudPage, showField, orderField } from './crud.js';
import { PRESS } from '../config/defaults.js';

const KINDS = [['Television', 'Television'], ['Radio', 'Radio'], ['Podcast', 'Podcast'], ['Print', 'Print'], ['Online', 'Online']];
const ICON = { Television: 'tv', Radio: 'radio', Podcast: 'mic', Print: 'newspaper', Online: 'globe' };

export default async function press({ el }) {
  return crudPage(el, {
    collection: 'press', title: 'Press features', icon: 'tv', noun: 'feature', publicHref: '/media', seed: PRESS, size: '',
    searchText: (r) => `${r.outlet} ${r.country} ${r.text}`,
    columns: [
      { label: 'Outlet', render: (r) => html`<div class="row"><span class="page-icon" style="width:32px;height:32px">${icon(r.icon || 'tv')}</span><div><b>${r.outlet}</b><div class="tiny muted">${r.kind} · ${r.country}</div></div></div>` },
      { label: 'Order', render: (r) => r.order ?? '-' },
    ],
    defaults: { active: true, kind: 'Television', order: 10 },
    fields: () => [
      { name: 'outlet', label: 'Outlet', required: true, span: 6 }, { name: 'country', label: 'Country', span: 6 },
      { name: 'kind', label: 'Type', type: 'select', options: KINDS, required: true, span: 6 }, { name: 'url', label: 'Link to the clip (optional)', span: 6, placeholder: 'https://' },
      { name: 'text', label: 'What it was about', type: 'textarea', rows: 3, required: true, maxlength: 400 },
      showField, orderField,
    ],
    toDoc: (v) => ({ outlet: v.outlet, country: v.country || '', kind: v.kind, icon: ICON[v.kind] || 'tv', url: v.url || '', text: v.text, active: v.active, order: Number(v.order ?? 10) }),
  });
}
