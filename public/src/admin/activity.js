// /admin/activity: the audit trail: who changed what, when.
import { html, mount, $, debounce } from '../core/dom.js';
import { icon, empty, pageHead, badge } from '../components/ui.js';
import * as db from '../services/db.js';
import { fmtDateTime } from '../core/format.js';

const TONE = { create: 'ok', update: 'info', delete: 'bad', upload: 'info', bootstrap: 'brand', request: 'warn', subscribe: 'ok' };

export default async function activity({ el }) {
  const root = el.appendChild(document.createElement('div'));
  let rows = []; let search = '';
  mount(root, html`
    ${pageHead({ title: 'Activity log', icon: 'history', lede: 'Every content edit, request update, upload and account change, newest first. Entries cannot be edited or deleted.' })}
    <section class="card card-flush">
      <div class="toolbar"><label class="search">${icon('search')}<input class="input" placeholder="Filter by person, action or text" data-search></label></div>
      <div data-list><div class="loading"><div class="spinner"></div></div></div>
    </section>`);
  const list = $('[data-list]', root);
  const render = () => {
    const q = search.toLowerCase();
    const r = rows.filter((x) => !q || `${x.actorName} ${x.action} ${x.summary} ${x.collection}`.toLowerCase().includes(q));
    mount(list, r.length ? html`<div class="table-wrap"><table class="table"><thead><tr><th>When</th><th>Who</th><th>Action</th><th>Details</th></tr></thead><tbody>
      ${r.map((x) => html`<tr><td class="nowrap small">${fmtDateTime(x.at)}</td><td><b>${x.actorName}</b><div class="tiny muted">${x.actorRole}</div></td><td>${badge(x.action, TONE[x.action] || 'mute')}</td><td class="small">${x.summary}<div class="tiny muted">${x.collection}/${x.docId}</div></td></tr>`)}
    </tbody></table></div>` : empty({ icon: 'history', title: 'No activity yet' }));
  };
  $('[data-search]', root).addEventListener('input', debounce((e) => { search = e.target.value; render(); }, 150));
  return db.watch('audit_logs', { orderBy: ['at', 'desc'], limit: 300 }, (r) => { rows = r; render(); }, (err) => mount(list, empty({ icon: 'triangle-alert', title: 'Could not load', text: err.message })));
}
