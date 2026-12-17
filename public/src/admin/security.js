// /admin/security: Site security. Administrators lock the setup page (so nobody can use it to create
// an administrator), open or close client-portal registration, and review who can sign in.
import { html, mount, $, busy } from '../core/dom.js';
import { icon, card, pageHead, badge, empty } from '../components/ui.js';
import { confirmDialog } from '../components/modal.js';
import { toast, toastError } from '../components/toast.js';
import * as db from '../services/db.js';
import { api } from '../services/api.js';
import { fmtDateTime } from '../core/format.js';

const SWITCHES = [
  {
    key: 'setupDisabled', on: true, icon: 'lock', title: 'Setup page (/setup)',
    text: 'The setup page creates the very first administrator. Once your site is running it is no longer needed, and leaving it open gives attackers a door to try. Keep it disabled: the page then returns "not found" and the server refuses any setup attempt.',
    onLabel: 'Disabled (recommended)', offLabel: 'Enabled', disableText: 'Disable setup', enableText: 'Enable setup',
    warnEnable: 'Re-enabling the setup page reopens a door for creating an administrator (the setup secret is still required, and setup refuses to run twice). Only do this if Fusion Force or Keypole Technologies asks you to.',
  },
  {
    key: 'registrationDisabled', on: true, icon: 'user-x', title: 'Client portal registration (/register)',
    text: 'Clients normally create their own portal to follow booking requests and message the team. Close registration if you see spam sign-ups or only want to invite clients personally. Existing clients can still sign in.',
    onLabel: 'Closed', offLabel: 'Open', disableText: 'Close registration', enableText: 'Open registration',
  },
];

export default async function security({ el }) {
  const root = el.appendChild(document.createElement('div'));
  mount(root, html`${pageHead({ title: 'Site security', icon: 'shield-check', lede: 'Control the doors into your website. Every change here is recorded in the activity log.' })}<div data-body><div class="loading"><div class="spinner"></div></div></div>`);
  const body = $('[data-body]', root);

  const render = (sec, team, events) => {
    const admins = team.filter((m) => m.role === 'admin' && m.active !== false);
    const deactivated = team.filter((m) => m.active === false);
    const score = [sec.setupDisabled, admins.length <= 3].filter(Boolean).length;
    mount(body, html`
      <div class="welcome sec-banner ${sec.setupDisabled ? '' : 'warn'}">
        <div><h2>${sec.setupDisabled ? 'Your site is locked down' : 'Action recommended'}</h2>
          <p>${sec.setupDisabled ? 'The setup page is disabled and team accounts sign in with administrator-issued passwords only.' : 'The setup page is open. Disable it below so nobody can try to create an administrator.'}</p></div>
        <span class="sec-score">${icon(sec.setupDisabled ? 'shield-check' : 'shield-alert')}<b>${score}/2</b><small>checks passed</small></span>
      </div>
      <div class="stack">
        ${SWITCHES.map((s) => {
          const value = Boolean(sec[s.key]);
          return html`<section class="card sec-switch">
            <div class="card-body row" style="align-items:flex-start;gap:16px">
              <span class="page-icon">${icon(s.icon)}</span>
              <div class="grow"><h3 style="font-size:1rem">${s.title} ${value ? badge(s.onLabel, 'ok') : badge(s.offLabel, s.key === 'setupDisabled' ? 'bad' : 'info')}</h3><p class="small muted mt" style="margin-top:6px;max-width:80ch">${s.text}</p></div>
              <button class="btn ${value ? '' : 'btn-primary'}" data-switch="${s.key}" data-to="${value ? '' : '1'}">${value ? s.enableText : s.disableText}</button>
            </div>
          </section>`;
        })}
        <div class="grid grid-2">
          ${card({ title: 'Who can sign in to the admin', icon: 'users-round', actions: html`<a class="btn btn-sm" href="/admin/team">Manage team</a>`, body: html`
            <ul class="sec-list">
              <li>${icon('shield-check')}<span><b>${admins.length}</b> active administrator${admins.length === 1 ? '' : 's'} ${admins.length > 3 ? badge('Consider fewer', 'warn') : ''}</span></li>
              <li>${icon('users')}<span><b>${team.filter((m) => m.role === 'staff' && m.active !== false).length}</b> active team member${team.filter((m) => m.role === 'staff' && m.active !== false).length === 1 ? '' : 's'}</span></li>
              <li>${icon('user-x')}<span><b>${deactivated.length}</b> deactivated account${deactivated.length === 1 ? '' : 's'}</span></li>
              <li>${icon('key-round')}<span>Passwords are issued and reset by administrators only (no self-service reset on the team sign-in)</span></li>
              <li>${icon('timer')}<span>Team sessions end when the browser closes and after 30 minutes without activity</span></li>
              <li>${icon('fingerprint')}<span>Team access requires email + password; other sign-in methods never get admin rights</span></li>
            </ul>` })}
          ${card({ title: 'Recent security activity', icon: 'history', flush: true, actions: html`<a class="btn btn-sm" href="/admin/activity">Full log</a>`,
            body: events.length ? events.map((x) => html`<div class="list-item"><div class="grow"><b class="small">${x.summary}</b><div class="tiny muted">${x.actorName} · ${fmtDateTime(x.at)}</div></div></div>`) : empty({ icon: 'history', title: 'Nothing yet' }) })}
        </div>
        <p class="tiny muted">${sec.updatedBy ? `Last changed by ${sec.updatedBy} · ${fmtDateTime(sec.updatedAt)}` : 'These settings have not been changed yet.'} Also protected by the server: rate limits on public forms, strict security headers, and Firestore rules that keep every private record private.</p>
      </div>`);
  };

  const load = async () => {
    const [sec, team, logs] = await Promise.all([
      db.get('settings', 'security').catch(() => null),
      db.list('team').catch(() => []),
      db.list('audit_logs', { orderBy: ['at', 'desc'], limit: 120 }).catch(() => []),
    ]);
    const events = logs.filter((x) => x.collection === 'team' || (x.collection === 'settings' && x.docId === 'security') || x.action === 'bootstrap' || (x.collection === 'clients' && /deactivated|reactivated/i.test(x.summary))).slice(0, 8);
    render(sec || { setupDisabled: false, registrationDisabled: false }, team, events);
  };

  root.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-switch]');
    if (!b) return;
    const s = SWITCHES.find((x) => x.key === b.dataset.switch);
    const value = b.dataset.to === '1';
    if (!value && s.warnEnable && !await confirmDialog({ title: `${s.enableText}?`, text: s.warnEnable, confirmLabel: s.enableText, danger: true })) return;
    busy(b, async () => {
      try { await api.post('/admin/security', { [s.key]: value }); toast(`${s.title.split(' (')[0]}: ${value ? s.onLabel.split(' (')[0].toLowerCase() : s.offLabel.toLowerCase()}.`); await load(); } catch (err) { toastError(err); }
    });
  });
  await load();
}
