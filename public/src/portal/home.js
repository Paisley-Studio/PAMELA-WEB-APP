// /portal: the client's overview: requests, unread messages, latest resources and quick actions.
import { html, mount, $ } from '../core/dom.js';
import { icon, stat, card, empty, status, alert } from '../components/ui.js';
import { session } from '../core/session.js';
import * as db from '../services/db.js';
import { api } from '../services/api.js';
import { resendVerification } from '../services/auth.js';
import { toast } from '../components/toast.js';
import { fmtDate, ago } from '../core/format.js';
import { ENGAGEMENTS } from '../config/defaults.js';

const typeName = (v) => (ENGAGEMENTS.find(([k]) => k === v) || [, v || '-'])[1];
export const STAGES = [['new', 'Received'], ['contacted', 'In conversation'], ['proposal', 'Proposal sent'], ['booked', 'Booked']];
export const stageLabel = (s) => (STAGES.find(([k]) => k === s) || [, s === 'declined' ? 'Not possible this time' : s === 'cancelled' ? 'Cancelled' : s])[1];

export default async function portalHome({ el }) {
  const root = el.appendChild(document.createElement('div'));
  const state = { requests: [], threads: [], resources: [] };
  if (session.verified) api.post('/portal/link').catch(() => {}); // attach earlier requests sent with this email

  const render = () => {
    const open = state.requests.filter((r) => !['declined', 'cancelled'].includes(r.status));
    const unread = state.threads.filter((t) => t.unreadClient);
    const h = new Date().getHours();
    mount(root, html`
      ${session.verified ? '' : html`<div class="mb">${alert(html`Please confirm your email address (check your inbox) so we can link earlier requests to your portal. <button class="btn btn-sm" data-resend>Resend email</button>`, 'warn', 'mail')}</div>`}
      <div class="welcome">
        <div><h2>Good ${h < 12 ? 'morning' : h < 17 ? 'afternoon' : 'evening'}, ${session.name.split(' ')[0]}</h2>
          <p>${session.client?.organization ? `${session.client.organization} · ` : ''}${open.length} active request${open.length === 1 ? '' : 's'} · ${unread.length} unread message${unread.length === 1 ? '' : 's'}</p></div>
        <div class="row row-wrap"><a class="btn btn-lg" href="/contact">${icon('calendar-plus')}New booking request</a><a class="btn btn-lg" href="/portal/messages?new=1">${icon('message-square')}Message the team</a></div>
      </div>
      <div class="stats">
        ${stat({ label: 'Active requests', value: open.length, icon: 'calendar-heart', href: '/portal/requests' })}
        ${stat({ label: 'Booked', value: state.requests.filter((r) => r.status === 'booked').length, icon: 'badge-check', tone: 'ok', href: '/portal/requests' })}
        ${stat({ label: 'Unread messages', value: unread.length, icon: 'messages-square', tone: unread.length ? 'warn' : '', href: '/portal/messages' })}
        ${stat({ label: 'Resources', value: state.resources.length, icon: 'folder-open', href: '/portal/resources' })}
      </div>
      <div class="grid grid-side">
        ${card({ title: 'My requests', icon: 'calendar-heart', flush: true, actions: html`<a class="btn btn-sm" href="/portal/requests">All</a>`,
          body: state.requests.length ? state.requests.slice(0, 5).map((r) => html`<a class="list-item" href="/portal/requests" style="color:inherit"><span class="page-icon" style="width:30px;height:30px">${icon('calendar-heart')}</span><div class="grow"><b>${typeName(r.eventType)}${r.eventDate ? ` · ${fmtDate(r.eventDate)}` : ''}</b><div class="tiny muted">Ref ${r.ref} · sent ${ago(r.createdAt)}</div></div>${status(r.status, stageLabel(r.status))}</a>`)
            : empty({ icon: 'calendar-heart', title: 'No requests yet', text: 'Send a booking request and follow it here.', action: html`<a class="btn btn-primary btn-sm" href="/contact">Request a date</a>` }) })}
        ${card({ title: 'Messages', icon: 'messages-square', flush: true, actions: html`<a class="btn btn-sm" href="/portal/messages">Open</a>`,
          body: state.threads.length ? state.threads.slice(0, 5).map((t) => html`<a class="list-item ${t.unreadClient ? 'active' : ''}" href="/portal/messages/${t.id}" style="color:inherit"><div class="grow"><b>${t.subject}</b><div class="tiny muted truncate">${t.lastMessage || ''}</div></div><span class="tiny muted">${ago(t.updatedAt)}</span></a>`)
            : empty({ icon: 'messages-square', title: 'No conversations yet', action: html`<a class="btn btn-primary btn-sm" href="/portal/messages?new=1">Start one</a>` }) })}
      </div>
      ${state.resources.length ? html`<div class="mt">${card({ title: 'Latest resources', icon: 'folder-open', flush: true, body: state.resources.slice(0, 4).map((x) => html`<a class="list-item" href="${x.url}" target="_blank" rel="noopener" style="color:inherit"><span class="page-icon" style="width:30px;height:30px">${icon(/\.pdf($|\?)/i.test(x.url) ? 'file-text' : 'link')}</span><div class="grow"><b>${x.title}</b><div class="tiny muted">${x.note || ''}</div></div>${icon('download')}</a>`) })}</div>` : ''}`);
  };

  root.addEventListener('click', (e) => { if (e.target.closest('[data-resend]')) resendVerification().then(() => toast('Confirmation email sent.', 'info')); });
  mount(root, html`<div class="loading"><div class="spinner"></div></div>`);
  const mine = [['uid', '==', session.uid]];
  const subs = [
    db.watch('requests', { where: mine }, (rows) => { state.requests = rows.sort((a, b) => String(b.ref).localeCompare(a.ref)).sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0)); render(); }, () => render()),
    db.watch('threads', { where: mine }, (rows) => { state.threads = rows.sort((a, b) => (b.updatedAt?.seconds || 0) - (a.updatedAt?.seconds || 0)); render(); }, () => render()),
    db.watch('resources', { where: mine }, (rows) => { state.resources = rows.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0)); render(); }, () => render()),
  ];
  return () => subs.forEach((off) => off());
}
