// /admin/requests: booking and media requests from /contact, with status, private notes and reply.
import { html, mount, $, debounce, busy } from '../core/dom.js';
import { icon, empty, pageHead, status, kv, tabs, badge } from '../components/ui.js';
import { openModal, confirmDialog } from '../components/modal.js';
import { termsBadge, termsText } from '../components/terms.js';
import { toast, toastError } from '../components/toast.js';
import * as db from '../services/db.js';
import { isAdmin } from '../core/session.js';
import { fmtDate, fmtDateTime, ago, downloadCsv } from '../core/format.js';
import { ENGAGEMENTS } from '../config/defaults.js';

const STATUSES = [['new', 'New'], ['contacted', 'Contacted'], ['proposal', 'Proposal sent'], ['booked', 'Booked'], ['declined', 'Declined'], ['cancelled', 'Cancelled']];
const typeName = (v) => (ENGAGEMENTS.find(([k]) => k === v) || [, v || '-'])[1];
const label = (v) => (STATUSES.find(([k]) => k === v) || [, v])[1];

export default async function requests({ el, query }) {
  const root = el.appendChild(document.createElement('div'));
  let rows = []; let search = ''; let view = 'open'; let opened = false;
  mount(root, html`
    ${pageHead({ title: 'Booking requests', icon: 'calendar-heart', lede: 'Every request sent from the website. Reply by email, then move it along: contacted → proposal → booked.', actions: html`<button class="btn" data-export>${icon('download')}Export CSV</button>` })}
    <section class="card card-flush">
      <div style="padding:0 12px" data-tabs></div>
      <div class="toolbar"><label class="search">${icon('search')}<input class="input" placeholder="Search name, organisation, email…" data-search></label><span class="grow"></span><span class="small muted" data-count></span></div>
      <div data-list><div class="loading"><div class="spinner"></div></div></div>
    </section>`);
  const list = $('[data-list]', root);

  const filtered = () => {
    const q = search.toLowerCase();
    return rows.filter((r) => (view === 'all' || (view === 'open' ? ['new', 'contacted', 'proposal'].includes(r.status) : r.status === view)))
      .filter((r) => !q || `${r.fullName} ${r.organization} ${r.email} ${r.details} ${r.ref}`.toLowerCase().includes(q));
  };
  const render = () => {
    const n = (s) => rows.filter((r) => r.status === s).length;
    mount($('[data-tabs]', root), tabs([['open', 'Open', n('new') + n('contacted') + n('proposal')], ['new', 'New', n('new')], ['booked', 'Booked', n('booked')], ['all', 'All', rows.length]], view));
    const shown = filtered();
    $('[data-count]', root).textContent = `${shown.length} request${shown.length === 1 ? '' : 's'}`;
    mount(list, shown.length ? html`<div class="table-wrap"><table class="table"><thead><tr><th>From</th><th>Engagement</th><th>Event</th><th>Status</th><th>Terms</th><th>Received</th><th class="right"></th></tr></thead><tbody>
      ${shown.map((r) => html`<tr class="clickable" data-open="${r.id}">
        <td><b>${r.fullName}</b>${r.status === 'new' ? html` ${badge('New', 'warn')}` : ''}<div class="tiny muted">${r.organization} · ${r.email}</div></td>
        <td>${typeName(r.eventType)}<div class="tiny muted">${r.format || ''}${r.audience ? ` · ${r.audience}` : ''}</div></td>
        <td>${r.eventDate ? fmtDate(r.eventDate) : '-'}</td>
        <td>${status(r.status, label(r.status))}</td>
        <td>${termsBadge(r.terms)}</td>
        <td class="small muted nowrap">${ago(r.createdAt)}</td>
        <td class="right"><button class="btn btn-sm" data-open="${r.id}">${icon('eye')}Open</button></td></tr>`)}
    </tbody></table></div>` : empty({ icon: 'calendar-heart', title: view === 'open' ? 'Nothing waiting' : 'No requests here', text: 'New requests from the website appear here instantly.' }));
  };

  const open = (r) => {
    const m = openModal({
      title: `${r.fullName} · ${r.ref || ''}`, size: 'lg',
      body: html`
        ${kv([['Organisation', r.organization], ['Email', html`<a href="mailto:${r.email}">${r.email}</a>`], ['Phone', r.phone ? html`<a href="tel:${r.phone}">${r.phone}</a>` : ''], ['Engagement', typeName(r.eventType)], ['Topic', r.topic], ['Event date', r.eventDate ? fmtDate(r.eventDate) : ''], ['Format', r.format], ['Audience', r.audience], ['Received', fmtDateTime(r.createdAt)], ['Terms & Conditions', termsText(r.terms)]])}
        <h4 class="form-section" style="margin:18px 0 8px">Their message</h4>
        <div class="panel-soft pre">${r.details}</div>
        <div class="form-grid mt">
          <div class="field span-6"><label>Status</label><select class="select" data-status>${STATUSES.map(([v, t]) => html`<option value="${v}" ${v === r.status ? 'selected' : ''}>${t}</option>`)}</select></div>
          <div class="field span-12"><label>Private notes</label><textarea class="textarea" rows="4" data-notes placeholder="Fee discussed, travel, next steps…">${r.notes || ''}</textarea></div>
        </div>`,
      foot: html`${isAdmin() ? html`<button class="btn btn-danger" data-del>${icon('trash-2')}Delete</button>` : ''}<span class="spacer"></span>
        <a class="btn" href="mailto:${r.email}?subject=${encodeURIComponent(`Your booking request · ${r.ref || 'Fusion Force'}`)}&body=${encodeURIComponent(`Dear ${r.fullName.split(' ')[0]},\n\nThank you for your interest in working with Pamela Robinson.\n\n`)}">${icon('reply')}Reply by email</a>
        <button class="btn btn-primary" data-save>${icon('save')}Save</button>`,
    });
    // Opening a new request marks it as seen (contacted stays a deliberate choice).
    $('[data-save]', m.el).addEventListener('click', (e) => busy(e.currentTarget, async () => {
      try {
        await db.save('requests', r.id, { status: $('[data-status]', m.el).value, notes: $('[data-notes]', m.el).value.slice(0, 4000) }, `Updated request ${r.ref || r.id} from ${r.fullName}: ${label($('[data-status]', m.el).value)}`);
        toast('Saved.'); m.close();
      } catch (err) { toastError(err); }
    }));
    $('[data-del]', m.el)?.addEventListener('click', async () => {
      if (!await confirmDialog({ title: 'Delete this request?', text: 'This cannot be undone.', confirmLabel: 'Delete', danger: true })) return;
      try { await db.remove('requests', r.id, `Deleted request from ${r.fullName}`); toast('Deleted.'); m.close(); } catch (err) { toastError(err); }
    });
  };

  root.addEventListener('click', (e) => {
    const t = e.target.closest('[data-tab]'); if (t) { view = t.dataset.tab; render(); return; }
    const o = e.target.closest('[data-open]'); if (o) { const r = rows.find((x) => x.id === o.dataset.open); if (r) open(r); return; }
    if (e.target.closest('[data-export]')) {
      downloadCsv(`fusion-force-requests-${new Date().toISOString().slice(0, 10)}.csv`, ['Reference', 'Received', 'Status', 'Name', 'Email', 'Phone', 'Organisation', 'Engagement', 'Topic', 'Event date', 'Format', 'Audience', 'Details', 'Notes', 'Terms & Conditions'],
        filtered().map((r) => [r.ref, fmtDateTime(r.createdAt), label(r.status), r.fullName, r.email, r.phone, r.organization, typeName(r.eventType), r.topic, r.eventDate, r.format, r.audience, r.details, r.notes, termsText(r.terms)]));
    }
  });
  $('[data-search]', root).addEventListener('input', debounce((e) => { search = e.target.value; render(); }, 150));
  return db.watch('requests', { orderBy: ['createdAt', 'desc'], limit: 500 }, (r) => {
    rows = r; render();
    if (!opened && query.open) { opened = true; const x = rows.find((y) => y.id === query.open); if (x) open(x); }
  }, (err) => mount(list, empty({ icon: 'triangle-alert', title: 'Could not load', text: err.message })));
}
