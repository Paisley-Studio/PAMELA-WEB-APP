// /admin: what needs attention (new booking requests), audience growth and privacy-friendly traffic.
import { html, mount } from '../core/dom.js';
import { icon, stat, card, empty, status, bars } from '../components/ui.js';
import { session } from '../core/session.js';
import * as db from '../services/db.js';
import { today, addDays, ago, number, fmtDate } from '../core/format.js';
import { ENGAGEMENTS } from '../config/defaults.js';

const pageName = (k) => (k === 'home' ? 'Home' : `/${k.replace(/_/g, '/')}`);
const typeName = (v) => (ENGAGEMENTS.find(([k]) => k === v) || [, v])[1];

export default async function dashboard({ el }) {
  const root = el.appendChild(document.createElement('div'));
  const day = today();
  const from = addDays(day, -29);
  const state = { requests: [], analytics: [], subscribers: null, events: [] };

  const render = () => {
    const a = Object.fromEntries(state.analytics.map((x) => [x.id, x]));
    const last14 = Array.from({ length: 14 }, (_, i) => addDays(day, i - 13));
    const series = last14.map((d) => ({ d, views: a[d]?.views || 0, visitors: a[d]?.visitors || 0 }));
    const max = Math.max(1, ...series.map((s) => s.views));
    const t = state.analytics.reduce((s, x) => ({ views: s.views + (x.views || 0), visitors: s.visitors + (x.visitors || 0), requests: s.requests + (x.requests || 0), subs: s.subs + (x.subscribers || 0), downloads: s.downloads + (x.downloads || 0), mobile: s.mobile + (x.devices?.mobile || 0), desktop: s.desktop + (x.devices?.desktop || 0) }), { views: 0, visitors: 0, requests: 0, subs: 0, downloads: 0, mobile: 0, desktop: 0 });
    const paths = {};
    state.analytics.forEach((x) => Object.entries(x.paths || {}).forEach(([k, v]) => { paths[k] = (paths[k] || 0) + v; }));
    const topPages = Object.entries(paths).sort((x, y) => y[1] - x[1]).slice(0, 7).map(([k, v]) => ({ label: pageName(k), value: v }));
    const byType = {};
    state.requests.forEach((r) => { byType[typeName(r.eventType)] = (byType[typeName(r.eventType)] || 0) + 1; });
    const fresh = state.requests.filter((r) => r.status === 'new');
    const upcoming = state.events.filter((e) => e.date && e.date >= day).sort((x, y) => x.date.localeCompare(y.date));
    const h = new Date().getHours();

    mount(root, html`
      <div class="welcome">
        <div><h2>Good ${h < 12 ? 'morning' : h < 17 ? 'afternoon' : 'evening'}, ${session.name.split(' ')[0]}</h2>
          <p>${fresh.length} new booking request${fresh.length === 1 ? '' : 's'} · ${number(state.subscribers ?? 0)} newsletter subscribers${upcoming[0] ? ` · next event: ${upcoming[0].title} on ${fmtDate(upcoming[0].date)}` : ''}</p></div>
        <div class="row row-wrap"><a class="btn btn-lg" href="/admin/requests">${icon('calendar-heart')}Requests</a><a class="btn btn-lg" href="/" target="_blank" rel="noopener">${icon('globe')}Website</a></div>
      </div>
      <div class="stats">
        ${stat({ label: 'New requests', value: fresh.length, icon: 'calendar-heart', tone: fresh.length ? 'warn' : '', href: '/admin/requests' })}
        ${stat({ label: 'Requests · 30 days', value: number(t.requests), icon: 'inbox', hint: 'booking & media inquiries' })}
        ${stat({ label: 'Subscribers', value: state.subscribers ?? '…', icon: 'mail-check', hint: `${number(t.subs)} new in 30 days`, href: '/admin/subscribers' })}
        ${stat({ label: 'eBook downloads', value: number(t.downloads), icon: 'download', hint: 'last 30 days' })}
        ${stat({ label: 'Visitors · 30 days', value: number(t.visitors), icon: 'users', hint: `${number(t.views)} page views` })}
      </div>
      <div class="grid grid-side">
        ${card({ title: 'Latest booking requests', icon: 'calendar-heart', flush: true, actions: html`<a class="btn btn-sm" href="/admin/requests">All requests</a>`,
          body: state.requests.length ? html`<div class="table-wrap"><table class="table"><thead><tr><th>From</th><th>Engagement</th><th>Event date</th><th>Status</th><th>Received</th></tr></thead><tbody>
            ${state.requests.slice(0, 8).map((r) => html`<tr class="clickable" data-open="${r.id}"><td><a href="/admin/requests?open=${r.id}" style="color:inherit"><b>${r.fullName}</b></a><div class="tiny muted">${r.organization}</div></td><td>${typeName(r.eventType)}</td><td>${r.eventDate ? fmtDate(r.eventDate) : '-'}</td><td>${status(r.status)}</td><td class="small muted">${ago(r.createdAt)}</td></tr>`)}
          </tbody></table></div>` : empty({ icon: 'calendar-heart', title: 'No requests yet', text: 'Booking requests from /contact appear here instantly.' }) })}
        ${card({ title: 'Upcoming events', icon: 'calendar-days', flush: true, actions: html`<a class="btn btn-sm" href="/admin/events">Manage</a>`,
          body: upcoming.length ? upcoming.slice(0, 5).map((e) => html`<a class="list-item" href="/events/${e.slug || e.id}" target="_blank" rel="noopener" style="color:inherit"><span class="page-icon" style="width:30px;height:30px">${icon('ticket')}</span><div class="grow"><b>${e.title}</b><div class="tiny muted">${fmtDate(e.date)} · ${e.venue}</div></div></a>`)
            : empty({ icon: 'calendar-days', title: 'No upcoming events', action: html`<a class="btn btn-primary btn-sm" href="/admin/events">Add an event</a>` }) })}
      </div>
      <div class="grid grid-side mt">
        ${card({ title: 'Website traffic · last 14 days', icon: 'chart-column', actions: html`<span class="legend"><span><i></i>Page views</span><span><i class="alt"></i>Visitors</span></span>`, body: html`
          <div class="chart">${series.map((s) => html`<div class="chart-col"><div style="display:flex;gap:2px;align-items:flex-end;height:100%;width:100%;justify-content:center"><div class="chart-bar" style="height:${(s.views / max) * 100}%" data-v="${s.views} views"></div><div class="chart-bar alt" style="height:${(s.visitors / max) * 100}%" data-v="${s.visitors} visitors"></div></div><small>${s.d.slice(8)}</small></div>`)}</div>
          <p class="tiny muted mt">Anonymous counts only: no cookies, no IP addresses. Devices (30 days): ${number(t.mobile)} mobile · ${number(t.desktop)} desktop. Detailed reports are in Google Analytics (Firebase).</p>` })}
        ${card({ title: 'Most visited pages · 30 days', icon: 'globe', body: topPages.length ? bars(topPages, number) : empty({ icon: 'globe', title: 'No visits recorded yet' }) })}
      </div>
      <div class="grid grid-2 mt">
        ${card({ title: 'Requests by engagement type', icon: 'mic', body: Object.keys(byType).length ? bars(Object.entries(byType).map(([label, value]) => ({ label, value }))) : empty({ icon: 'mic', title: 'No requests yet' }) })}
        ${card({ title: 'Quick links', icon: 'zap', body: html`<div class="day-cols">
          ${[['newspaper', 'Write an insight', '/admin/insights'], ['calendar-days', 'Add an event', '/admin/events'], ['megaphone', 'Announcement bar', '/admin/content?tab=announce'], ['gift', 'Free eBook PDF', '/admin/content?tab=newsletter'], ['images', 'Upload photos', '/admin/gallery'], ['quote', 'Add a testimonial', '/admin/testimonials']].map(([ic, label, href]) => html`<a class="btn" href="${href}">${icon(ic)}${label}</a>`)}
        </div>` })}
      </div>`);
  };

  root.addEventListener('click', (e) => {
    const row = e.target.closest('[data-open]');
    if (row && !e.target.closest('a')) import('../core/router.js').then(({ navigate }) => navigate(`/admin/requests?open=${row.dataset.open}`));
  });
  mount(root, html`<div class="loading"><div class="spinner"></div></div>`);
  const subs = [
    db.watch('requests', { orderBy: ['createdAt', 'desc'], limit: 100 }, (rows) => { state.requests = rows; render(); }, () => render()),
  ];
  Promise.all([
    db.list('analytics', { where: [['__name__', '>=', from]], limit: 40 }).catch(() => []),
    db.count('subscribers', [['active', '==', true]]).catch(() => null),
    db.list('events').catch(() => []),
  ]).then(([analytics, subscribers, events]) => { Object.assign(state, { analytics, subscribers, events }); render(); });
  return () => subs.forEach((off) => off());
}
