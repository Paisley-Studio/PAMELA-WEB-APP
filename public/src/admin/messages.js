// /admin/messages and /admin/messages/:id: the team inbox for client conversations.
import { html, mount, $ } from '../core/dom.js';
import { icon, empty, pageHead, tabs } from '../components/ui.js';
import { confirmDialog } from '../components/modal.js';
import { toast, toastError } from '../components/toast.js';
import * as db from '../services/db.js';
import { api } from '../services/api.js';
import { isAdmin } from '../core/session.js';
import { ago } from '../core/format.js';
import { mountThread } from '../components/thread.js';

export default async function adminMessages({ el, params }) {
  const root = el.appendChild(document.createElement('div'));
  let rows = []; let view = 'open'; let openId = params.id || ''; let stopThread = null;
  mount(root, html`
    ${pageHead({ title: 'Client messages', icon: 'messages-square', lede: 'Private conversations with clients from their portal. Replies appear in their portal instantly.' })}
    <div class="card card-flush" style="margin-bottom:12px"><div style="padding:0 12px" data-tabs></div></div>
    <div class="inbox"><section class="card card-flush inbox-list" data-list><div class="loading"><div class="spinner"></div></div></section><section class="card inbox-view"><div data-actions class="row" style="justify-content:flex-end;padding:10px 12px 0"></div><div data-view></div></section></div>`);
  const list = $('[data-list]', root); const viewEl = $('[data-view]', root); const acts = $('[data-actions]', root);

  const draw = () => {
    const unread = rows.filter((t) => t.unreadStaff).length;
    mount($('[data-tabs]', root), tabs([['open', 'Open', rows.filter((t) => t.status !== 'closed').length], ['unread', 'Unread', unread], ['closed', 'Closed', rows.filter((t) => t.status === 'closed').length]], view));
    const shown = rows.filter((t) => (view === 'open' ? t.status !== 'closed' : view === 'unread' ? t.unreadStaff : t.status === 'closed'));
    mount(list, shown.length ? shown.map((t) => html`<a class="list-item ${t.id === openId ? 'active' : ''}" href="/admin/messages/${t.id}" data-pick="${t.id}" style="color:inherit"><div class="grow"><b>${t.unreadStaff ? html`<span class="dot-new"></span>` : ''}${t.name}</b> <span class="tiny muted">${t.organization || ''}</span><div class="small truncate">${t.subject}</div><div class="tiny muted truncate">${t.lastMessage || ''}</div></div><span class="tiny muted nowrap">${ago(t.updatedAt)}</span></a>`) : empty({ icon: 'inbox', title: 'Nothing here' }));
  };
  const show = () => {
    stopThread?.(); stopThread = null;
    const t = rows.find((x) => x.id === openId);
    if (!t) { mount(acts, ''); mount(viewEl, empty({ icon: 'messages-square', title: 'Choose a conversation' })); return; }
    mount(acts, html`<button class="btn btn-sm" data-toggle>${t.status === 'closed' ? icon('rotate-ccw') : icon('check')}${t.status === 'closed' ? 'Reopen' : 'Close conversation'}</button>${isAdmin() ? html`<button class="btn btn-sm btn-danger" data-del>${icon('trash-2')}</button>` : ''}`);
    stopThread = mountThread(viewEl, t, 'staff');
  };
  root.addEventListener('click', async (e) => {
    const tb = e.target.closest('[data-tab]'); if (tb) { view = tb.dataset.tab; draw(); return; }
    const p = e.target.closest('[data-pick]'); if (p) { e.preventDefault(); openId = p.dataset.pick; history.replaceState({}, '', `/admin/messages/${openId}`); draw(); show(); return; }
    const t = rows.find((x) => x.id === openId);
    if (e.target.closest('[data-toggle]') && t) { try { await api.patch(`/admin/threads/${t.id}`, { status: t.status === 'closed' ? 'open' : 'closed' }); toast('Updated.'); } catch (err) { toastError(err); } }
    if (e.target.closest('[data-del]') && t && await confirmDialog({ title: 'Delete this conversation?', text: 'All its messages are removed for the client too. This cannot be undone.', confirmLabel: 'Delete', danger: true })) {
      try { await api.del(`/admin/threads/${t.id}`); openId = ''; toast('Deleted.'); } catch (err) { toastError(err); }
    }
  });
  const stop = db.watch('threads', { orderBy: ['updatedAt', 'desc'], limit: 500 }, (r) => {
    const prev = rows.find((x) => x.id === openId);
    rows = r;
    const now = rows.find((x) => x.id === openId);
    draw();
    if (!stopThread || !now || prev?.status !== now.status) show();
  }, (err) => mount(list, empty({ icon: 'triangle-alert', title: 'Could not load', text: err.message })));
  return () => { stop(); stopThread?.(); };
}
