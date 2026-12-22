// /admin/subscribers: newsletter list (free eBook sign-ups), with CSV export for your email tool.
import { html, mount, $, debounce } from '../core/dom.js';
import { icon, empty, pageHead, badge, tabs } from '../components/ui.js';
import { confirmDialog } from '../components/modal.js';
import { termsBadge, termsText } from '../components/terms.js';
import { toast, toastError } from '../components/toast.js';
import * as db from '../services/db.js';
import { isAdmin } from '../core/session.js';
import { fmtDate, downloadCsv } from '../core/format.js';

export default async function subscribers({ el }) {
  const root = el.appendChild(document.createElement('div'));
  let rows = []; let search = ''; let view = 'active';
  mount(root, html`
    ${pageHead({ title: 'Subscribers', icon: 'mail-check', lede: 'People who joined the monthly newsletter (and received the free eBook). Export to CSV to import into Mailchimp, Brevo, Flodesk or any email tool.', actions: html`<button class="btn btn-primary" data-export>${icon('download')}Export CSV</button>` })}
    <section class="card card-flush">
      <div style="padding:0 12px" data-tabs></div>
      <div class="toolbar"><label class="search">${icon('search')}<input class="input" placeholder="Search email or name" data-search></label><span class="grow"></span><span class="small muted" data-count></span></div>
      <div data-list><div class="loading"><div class="spinner"></div></div></div>
    </section>`);
  const list = $('[data-list]', root);
  const filtered = () => {
    const q = search.toLowerCase();
    return rows.filter((r) => (view === 'all' ? true : view === 'active' ? r.active !== false : r.active === false)).filter((r) => !q || `${r.email} ${r.name}`.toLowerCase().includes(q));
  };
  const render = () => {
    mount($('[data-tabs]', root), tabs([['active', 'Subscribed', rows.filter((r) => r.active !== false).length], ['off', 'Unsubscribed', rows.filter((r) => r.active === false).length], ['all', 'All', rows.length]], view));
    const shown = filtered();
    $('[data-count]', root).textContent = `${shown.length} subscriber${shown.length === 1 ? '' : 's'}`;
    mount(list, shown.length ? html`<div class="table-wrap"><table class="table"><thead><tr><th>Email</th><th>Name</th><th>Signed up from</th><th>Date</th><th>Terms</th><th>Status</th><th class="right"></th></tr></thead><tbody>
      ${shown.map((r) => html`<tr><td><b>${r.email}</b></td><td>${r.name || '-'}</td><td>${r.source || '-'}</td><td class="nowrap">${fmtDate(r.createdAt)}</td><td title="${termsText(r.terms)}">${termsBadge(r.terms)}</td><td>${r.active === false ? badge('Unsubscribed', 'bad') : badge('Subscribed', 'ok')}</td>
        <td class="right nowrap"><button class="btn btn-sm" data-toggle="${r.id}">${r.active === false ? 'Resubscribe' : 'Unsubscribe'}</button>${isAdmin() ? html`<button class="btn btn-sm btn-danger" data-del="${r.id}" aria-label="Delete">${icon('trash-2')}</button>` : ''}</td></tr>`)}
    </tbody></table></div>` : empty({ icon: 'mail-check', title: 'No subscribers yet', text: 'Sign-ups from the home page, the footer and /books appear here.' }));
  };
  root.addEventListener('click', async (e) => {
    const t = e.target.closest('[data-tab]'); if (t) { view = t.dataset.tab; render(); return; }
    if (e.target.closest('[data-export]')) {
      const out = filtered();
      downloadCsv(`fusion-force-subscribers-${new Date().toISOString().slice(0, 10)}.csv`, ['Email', 'Name', 'Source', 'Signed up', 'Status', 'Terms & Conditions'], out.map((r) => [r.email, r.name, r.source, fmtDate(r.createdAt), r.active === false ? 'unsubscribed' : 'subscribed', termsText(r.terms)]));
      return;
    }
    const tg = e.target.closest('[data-toggle]');
    if (tg) { const r = rows.find((x) => x.id === tg.dataset.toggle); try { await db.save('subscribers', r.id, { active: r.active === false }, `${r.active === false ? 'Resubscribed' : 'Unsubscribed'} ${r.email}`); toast('Updated.'); } catch (err) { toastError(err); } return; }
    const d = e.target.closest('[data-del]');
    if (d) {
      const r = rows.find((x) => x.id === d.dataset.del);
      if (await confirmDialog({ title: 'Delete this subscriber?', text: `${r.email} will be removed completely (use this for data-deletion requests).`, confirmLabel: 'Delete', danger: true })) {
        try { await db.remove('subscribers', r.id, `Deleted subscriber ${r.email}`); toast('Deleted.'); } catch (err) { toastError(err); }
      }
    }
  });
  $('[data-search]', root).addEventListener('input', debounce((e) => { search = e.target.value; render(); }, 150));
  return db.watch('subscribers', { orderBy: ['createdAt', 'desc'], limit: 5000 }, (r) => { rows = r; render(); }, (err) => mount(list, empty({ icon: 'triangle-alert', title: 'Could not load', text: err.message })));
}
