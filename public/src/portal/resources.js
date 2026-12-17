// /portal/resources: files and links the team has shared with this client (agendas, slides, workbooks…).
import { html, mount } from '../core/dom.js';
import { icon, empty, pageHead } from '../components/ui.js';
import { session } from '../core/session.js';
import * as db from '../services/db.js';
import { fmtDate } from '../core/format.js';
import { safeUrl } from '../services/content.js';

export default async function portalResources({ el }) {
  const root = el.appendChild(document.createElement('div'));
  mount(root, html`${pageHead({ title: 'Resources', icon: 'folder-open', lede: 'Agendas, slides, workbooks and recordings shared with you by the Fusion Force team.' })}<div data-list><div class="loading"><div class="spinner"></div></div></div>`);
  const list = root.querySelector('[data-list]');
  return db.watch('resources', { where: [['uid', '==', session.uid]] }, (rows) => {
    rows.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
    mount(list, rows.length ? html`<div class="res-grid">${rows.map((x) => html`
      <a class="res-card card card-hover" href="${safeUrl(x.url)}" target="_blank" rel="noopener">
        <span class="page-icon">${icon(/\.pdf($|\?)/i.test(x.url) ? 'file-text' : /\.(jpe?g|png|webp)$/i.test(x.url) ? 'image' : 'link')}</span>
        <div class="grow"><b>${x.title}</b><div class="small muted">${x.note || ''}</div><div class="tiny muted">Shared ${fmtDate(x.createdAt)}</div></div>
        ${icon('download')}
      </a>`)}</div>` : empty({ icon: 'folder-open', title: 'Nothing shared yet', text: 'When the team shares materials for your engagement, they appear here.' }));
  }, (err) => mount(list, empty({ icon: 'triangle-alert', title: 'Could not load', text: err.message })));
}
