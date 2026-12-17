// A live conversation between a client and the Fusion Force team (threads/{id}/messages).
// Messages are written by the Worker (so the sender is always verified); reading is live via Firestore.
import { html, mount, $, busy } from '../core/dom.js';
import { icon, empty, status } from './ui.js';
import { toastError } from './toast.js';
import * as db from '../services/db.js';
import { api } from '../services/api.js';
import { fmtDateTime, ago } from '../core/format.js';

/** Mounts the conversation into `el`. side: 'client' | 'staff'. Returns cleanup. */
export function mountThread(el, thread, side) {
  mount(el, html`
    <div class="thread">
      <div class="thread-head">
        <div><b>${thread.subject}</b><div class="tiny muted">${side === 'staff' ? html`${thread.name} · ${thread.organization || thread.email}` : 'Conversation with the Fusion Force team'} · started ${fmtDateTime(thread.createdAt)}</div></div>
        ${status(thread.status || 'open')}
      </div>
      <div class="thread-log" data-log><div class="loading"><div class="spinner"></div></div></div>
      ${thread.status === 'closed' && side === 'client' ? html`<div class="thread-closed">${icon('lock')}This conversation is closed. Start a new one from Messages if you need anything else.</div>` : html`
      <form class="thread-form" data-form>
        <textarea class="textarea" name="text" rows="2" maxlength="4000" placeholder="${side === 'staff' ? 'Reply to the client…' : 'Write a message to the team…'}" required></textarea>
        <button class="btn btn-primary" type="submit">${icon('send')}Send</button>
      </form>`}
    </div>`);
  const log = $('[data-log]', el);
  const form = $('[data-form]', el);
  const markRead = () => api.post(`/threads/${thread.id}/read`).catch(() => {});
  const stop = db.watch(`threads/${thread.id}/messages`, { orderBy: ['at', 'asc'], limit: 500 }, (msgs) => {
    mount(log, msgs.length ? msgs.map((m) => html`
      <div class="msg ${m.from === side ? 'mine' : ''}">
        <div class="msg-bubble">${m.text}</div>
        <div class="msg-meta">${m.from === 'staff' ? (m.name || 'Fusion Force') : (m.name || 'Client')} · <span title="${fmtDateTime(m.at)}">${ago(m.at)}</span></div>
      </div>`) : empty({ icon: 'messages-square', title: 'No messages yet' }));
    log.scrollTop = log.scrollHeight;
    if (msgs.length && msgs[msgs.length - 1].from !== side) markRead();
  }, (err) => mount(log, empty({ icon: 'triangle-alert', title: 'Could not load messages', text: err.message })));
  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = form.text.value.trim();
    if (!text) return;
    busy($('button[type=submit]', form), async () => {
      try { await api.post(`/threads/${thread.id}/messages`, { text }); form.reset(); } catch (err) { toastError(err); }
    });
  });
  form?.text.addEventListener('keydown', (e) => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) form.requestSubmit(); });
  return stop;
}
