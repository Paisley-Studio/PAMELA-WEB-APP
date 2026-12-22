// /admin/clients: client portals: details, their requests and conversations, shared resources,
// and access (deactivate / reactivate).
import { html, mount, $, debounce } from '../core/dom.js';
import { icon, empty, pageHead, badge, avatar, kv, status } from '../components/ui.js';
import { openModal, confirmDialog } from '../components/modal.js';
import { formModal } from '../components/form.js';
import { termsBadge, termsText } from '../components/terms.js';
import { toast, toastError } from '../components/toast.js';
import * as db from '../services/db.js';
import { api } from '../services/api.js';
import { fmtDate, fmtDateTime, ago, downloadCsv } from '../core/format.js';
import { navigate } from '../core/router.js';

export default async function clients({ el }) {
  const root = el.appendChild(document.createElement('div'));
  let rows = []; let search = '';
  mount(root, html`
    ${pageHead({ title: 'Clients', icon: 'contact', lede: 'Organisations and people with a client portal. Open one to see their requests and messages, or to share materials with them.', actions: html`<button class="btn" data-export>${icon('download')}Export CSV</button>` })}
    <section class="card card-flush">
      <div class="toolbar"><label class="search">${icon('search')}<input class="input" placeholder="Search name, organisation, email…" data-search></label><span class="grow"></span><span class="small muted" data-count></span></div>
      <div data-list><div class="loading"><div class="spinner"></div></div></div>
    </section>`);
  const list = $('[data-list]', root);
  const filtered = () => { const q = search.toLowerCase(); return rows.filter((r) => !q || `${r.fullName} ${r.organization} ${r.email} ${r.country}`.toLowerCase().includes(q)); };
  const render = () => {
    const shown = filtered();
    $('[data-count]', root).textContent = `${shown.length} client${shown.length === 1 ? '' : 's'}`;
    mount(list, shown.length ? html`<div class="table-wrap"><table class="table"><thead><tr><th>Client</th><th>Organisation</th><th>Phone</th><th>Joined</th><th>Terms</th><th>Status</th><th class="right"></th></tr></thead><tbody>
      ${shown.map((c) => html`<tr class="clickable" data-open="${c.id}"><td><div class="row">${avatar(c.fullName)}<div><b>${c.fullName}</b><div class="tiny muted">${c.email}</div></div></div></td><td>${c.organization}<div class="tiny muted">${c.jobTitle || ''}${c.country ? ` · ${c.country}` : ''}</div></td><td>${c.phone || '-'}</td><td class="nowrap">${fmtDate(c.createdAt)}</td><td>${termsBadge(c.terms)}</td><td>${c.active === false ? badge('Deactivated', 'bad') : badge('Active', 'ok')}</td><td class="right"><button class="btn btn-sm" data-open="${c.id}">${icon('eye')}Open</button></td></tr>`)}
    </tbody></table></div>` : empty({ icon: 'contact', title: 'No client portals yet', text: 'Clients create their portal at /register (linked from every booking confirmation).' }));
  };

  const open = async (c) => {
    const m = openModal({ title: `${c.fullName} · ${c.organization}`, size: 'xl', body: html`<div class="loading"><div class="spinner"></div></div>`,
      foot: html`<button class="btn ${c.active === false ? '' : 'btn-danger'}" data-access>${c.active === false ? 'Reactivate portal' : 'Deactivate portal'}</button><span class="spacer"></span><a class="btn" href="mailto:${c.email}">${icon('mail')}Email</a><button class="btn" data-msg>${icon('message-square')}Send a message</button><button class="btn btn-primary" data-share>${icon('share-2')}Share a resource</button>` });
    const body = $('.modal-body', m.el);
    const mine = [['uid', '==', c.id]];
    const [reqs, threads, res] = await Promise.all([db.list('requests', { where: mine }).catch(() => []), db.list('threads', { where: mine }).catch(() => []), db.list('resources', { where: mine }).catch(() => [])]);
    const drawRes = (items) => (items.length ? items.map((x) => html`<div class="list-item"><span class="page-icon" style="width:30px;height:30px">${icon('file-text')}</span><div class="grow"><a href="${x.url}" target="_blank" rel="noopener"><b>${x.title}</b></a><div class="tiny muted">${x.note || ''} · ${fmtDate(x.createdAt)}</div></div><button class="btn btn-sm btn-danger" data-unshare="${x.id}" aria-label="Remove">${icon('trash-2')}</button></div>`) : html`<p class="muted small" style="padding:12px 16px">Nothing shared yet.</p>`);
    mount(body, html`
      <div class="grid grid-side">
        <div class="stack">
          <section class="card card-flush"><div class="card-head"><h3>${icon('calendar-heart')}Requests (${reqs.length})</h3></div>${reqs.length ? reqs.map((r) => html`<a class="list-item" href="/admin/requests?open=${r.id}" style="color:inherit"><div class="grow"><b>${r.ref}</b> · ${r.eventType}${r.eventDate ? ` · ${fmtDate(r.eventDate)}` : ''}<div class="tiny muted">${fmtDateTime(r.createdAt)}</div></div>${status(r.status)}</a>`) : html`<p class="muted small" style="padding:12px 16px">No requests linked yet.</p>`}</section>
          <section class="card card-flush"><div class="card-head"><h3>${icon('messages-square')}Conversations (${threads.length})</h3></div>${threads.length ? threads.map((t) => html`<a class="list-item" href="/admin/messages/${t.id}" style="color:inherit"><div class="grow"><b>${t.subject}</b><div class="tiny muted truncate">${t.lastMessage || ''}</div></div><span class="tiny muted">${ago(t.updatedAt)}</span></a>`) : html`<p class="muted small" style="padding:12px 16px">No conversations yet.</p>`}</section>
        </div>
        <div class="stack">
          <section class="card"><div class="card-head"><h3>${icon('id-card')}Details</h3></div><div class="card-body">${kv([['Email', c.email], ['Phone', c.phone], ['Role', c.jobTitle], ['Country', c.country], ['Joined', fmtDateTime(c.createdAt)], ['Email confirmed', c.verified ? 'Yes' : 'Not yet'], ['Terms & Conditions', termsText(c.terms)]])}</div></section>
          <section class="card card-flush"><div class="card-head"><h3>${icon('folder-open')}Shared resources</h3></div><div data-res>${drawRes(res)}</div></section>
        </div>
      </div>`);
    m.el.addEventListener('click', async (e) => {
      if (e.target.closest('a[href^="/admin"]')) m.close();
      const un = e.target.closest('[data-unshare]');
      if (un && await confirmDialog({ title: 'Remove this resource?', text: 'The client will no longer see it in their portal.', confirmLabel: 'Remove', danger: true })) {
        try { await db.remove('resources', un.dataset.unshare, `Unshared a resource from ${c.fullName}`); const left = res.filter((x) => x.id !== un.dataset.unshare); res.splice(0, res.length, ...left); mount($('[data-res]', m.el), drawRes(res)); toast('Removed.'); } catch (err) { toastError(err); }
      }
      if (e.target.closest('[data-share]')) {
        formModal({ title: `Share with ${c.fullName}`, submitLabel: 'Share',
          fields: [{ name: 'title', label: 'Title', required: true, placeholder: 'e.g. Keynote agenda, Workbook, Slides' }, { name: 'url', label: 'File', type: 'file', required: true, hint: 'Choose a PDF from the media library, or paste any https link (Drive, Dropbox, video…).' }, { name: 'note', label: 'Note (optional)', maxlength: 200 }],
          onSubmit: async (v) => { const id = await db.save('resources', null, { uid: c.id, title: v.title, url: v.url, note: v.note || '', createdAt: db.serverTimestamp() }, `Shared "${v.title}" with ${c.fullName}`); res.unshift({ id, ...v, createdAt: new Date() }); mount($('[data-res]', m.el), drawRes(res)); toast('Shared. It is now in their portal.'); } });
      }
      if (e.target.closest('[data-msg]')) {
        formModal({ title: `Message ${c.fullName}`, submitLabel: 'Send',
          fields: [{ name: 'subject', label: 'Subject', required: true, maxlength: 120 }, { name: 'text', label: 'Message', type: 'textarea', rows: 6, required: true, maxlength: 4000 }],
          onSubmit: async (v) => { const r = await api.post('/threads', { ...v, uid: c.id }); toast('Message sent.'); m.close(); navigate(`/admin/messages/${r.id}`); } });
      }
      if (e.target.closest('[data-access]')) {
        const activate = c.active === false;
        if (activate || await confirmDialog({ title: 'Deactivate this portal?', text: 'They will be signed out and unable to sign in until reactivated. Their data is kept.', confirmLabel: 'Deactivate', danger: true })) {
          try { await api.patch(`/admin/clients/${c.id}`, { active: activate }); toast(activate ? 'Portal reactivated.' : 'Portal deactivated.'); m.close(); } catch (err) { toastError(err); }
        }
      }
    });
  };

  root.addEventListener('click', (e) => {
    const o = e.target.closest('[data-open]'); if (o) { const c = rows.find((x) => x.id === o.dataset.open); if (c) open(c); return; }
    if (e.target.closest('[data-export]')) downloadCsv(`fusion-force-clients-${new Date().toISOString().slice(0, 10)}.csv`, ['Name', 'Email', 'Organisation', 'Role', 'Phone', 'Country', 'Joined', 'Status', 'Terms & Conditions'], filtered().map((c) => [c.fullName, c.email, c.organization, c.jobTitle, c.phone, c.country, fmtDate(c.createdAt), c.active === false ? 'deactivated' : 'active', termsText(c.terms)]));
  });
  $('[data-search]', root).addEventListener('input', debounce((e) => { search = e.target.value; render(); }, 150));
  return db.watch('clients', { orderBy: ['createdAt', 'desc'], limit: 2000 }, (r) => { rows = r; render(); }, (err) => mount(list, empty({ icon: 'triangle-alert', title: 'Could not load', text: err.message })));
}
