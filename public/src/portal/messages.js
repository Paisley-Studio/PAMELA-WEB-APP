// /portal/messages and /portal/messages/:id: private conversations with the Fusion Force team.
import { html, mount, $ } from '../core/dom.js';
import { icon, empty, pageHead } from '../components/ui.js';
import { formModal } from '../components/form.js';
import { toast } from '../components/toast.js';
import { session } from '../core/session.js';
import * as db from '../services/db.js';
import { api } from '../services/api.js';
import { ago } from '../core/format.js';
import { mountThread } from '../components/thread.js';

export default async function portalMessages({ el, params, query, navigate }) {
  const root = el.appendChild(document.createElement('div'));
  mount(root, html`
    ${pageHead({ title: 'Messages', icon: 'messages-square', lede: 'Private conversations with Pamela\'s team. We usually reply within one working day.', actions: html`<button class="btn btn-primary" data-new>${icon('plus')}New message</button>` })}
    <div class="inbox"><section class="card card-flush inbox-list" data-list><div class="loading"><div class="spinner"></div></div></section><section class="card inbox-view" data-view></section></div>`);
  const list = $('[data-list]', root); const view = $('[data-view]', root);
  let rows = []; let stopThread = null; let openId = params.id || '';

  const compose = () => formModal({
    title: 'New message', submitLabel: 'Send',
    fields: [{ name: 'subject', label: 'Subject', required: true, maxlength: 120 }, { name: 'text', label: 'Message', type: 'textarea', rows: 6, required: true, maxlength: 4000 }],
    values: { subject: query.ref ? `About request ${query.ref}` : '' },
    onSubmit: async (v) => { const r = await api.post('/threads', v); toast('Message sent.'); navigate(`/portal/messages/${r.id}`); },
  });
  const show = () => {
    stopThread?.(); stopThread = null;
    const t = rows.find((x) => x.id === openId);
    root.querySelectorAll('[data-open]').forEach((a) => a.classList.toggle('active', a.dataset.open === openId));
    if (!t) { mount(view, empty({ icon: 'messages-square', title: rows.length ? 'Choose a conversation' : 'No messages yet', action: html`<button class="btn btn-primary" data-new>Start a conversation</button>` })); return; }
    stopThread = mountThread(view, t, 'client');
  };
  root.addEventListener('click', (e) => { if (e.target.closest('[data-new]')) compose(); });
  if (query.new) setTimeout(compose, 50);
  const stop = db.watch('threads', { where: [['uid', '==', session.uid]] }, (r) => {
    const changed = !rows.some((x) => x.id === openId) || rows.length !== r.length;
    rows = r.sort((a, b) => (b.updatedAt?.seconds || 0) - (a.updatedAt?.seconds || 0));
    mount(list, rows.length ? rows.map((t) => html`<a class="list-item ${t.id === openId ? 'active' : ''}" href="/portal/messages/${t.id}" data-open="${t.id}" style="color:inherit"><div class="grow"><b>${t.unreadClient ? html`<span class="dot-new"></span>` : ''}${t.subject}</b><div class="tiny muted truncate">${t.lastMessage || ''}</div></div><span class="tiny muted">${ago(t.updatedAt)}</span></a>`) : empty({ icon: 'inbox', title: 'No conversations' }));
    if (changed || !stopThread) show();
  }, (err) => mount(list, empty({ icon: 'triangle-alert', title: 'Could not load', text: err.message })));
  return () => { stop(); stopThread?.(); };
}
