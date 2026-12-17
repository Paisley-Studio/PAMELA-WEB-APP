// /portal/requests: every booking request the client has sent, with its progress.
import { html, mount } from '../core/dom.js';
import { icon, empty, pageHead, status, kv } from '../components/ui.js';
import { session } from '../core/session.js';
import * as db from '../services/db.js';
import { fmtDate, fmtDateTime } from '../core/format.js';
import { ENGAGEMENTS } from '../config/defaults.js';
import { STAGES, stageLabel } from './home.js';

const typeName = (v) => (ENGAGEMENTS.find(([k]) => k === v) || [, v || '-'])[1];

export default async function portalRequests({ el }) {
  const root = el.appendChild(document.createElement('div'));
  mount(root, html`${pageHead({ title: 'My requests', icon: 'calendar-heart', lede: 'Follow each request from received to booked. Need to change something? Message the team.', actions: html`<a class="btn btn-primary" href="/contact">${icon('plus')}New request</a>` })}<div data-list><div class="loading"><div class="spinner"></div></div></div>`);
  const list = root.querySelector('[data-list]');
  return db.watch('requests', { where: [['uid', '==', session.uid]] }, (rows) => {
    rows.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
    mount(list, rows.length ? html`<div class="stack">${rows.map((r) => {
      const at = STAGES.findIndex(([k]) => k === r.status);
      return html`<section class="card"><div class="card-head"><h3>${icon('calendar-heart')}${typeName(r.eventType)}${r.eventDate ? ` · ${fmtDate(r.eventDate)}` : ''}</h3>${status(r.status, stageLabel(r.status))}</div>
        <div class="card-body">
          ${at >= 0 ? html`<div class="steps-bar">${STAGES.map(([k, l], i) => html`<div class="${i < at ? 'done' : i === at ? 'on' : ''}"><i>${i < at ? icon('check') : i + 1}</i>${l}</div>`)}</div>` : ''}
          ${kv([['Reference', html`<b>${r.ref}</b>`], ['Organisation', r.organization], ['Format', r.format], ['Audience', r.audience], ['Sent', fmtDateTime(r.createdAt)]])}
          <details class="mt"><summary class="small strong" style="cursor:pointer">Your message</summary><div class="panel-soft pre mt">${r.details}</div></details>
          <div class="row mt"><a class="btn btn-sm" href="/portal/messages?new=1&ref=${encodeURIComponent(r.ref)}">${icon('message-square')}Ask about this request</a></div>
        </div></section>`;
    })}</div>` : empty({ icon: 'calendar-heart', title: 'No requests yet', text: 'Requests you send while signed in appear here. Earlier requests are linked once your email is confirmed.', action: html`<a class="btn btn-primary" href="/contact">Request a date</a>` }));
  }, (err) => mount(list, empty({ icon: 'triangle-alert', title: 'Could not load', text: err.message })));
}
