// /admin/analytics: who is visiting: visitors and page views per day, top pages, countries,
// where visitors come from, devices, and how many become requests, subscribers and downloads.
// Counts are anonymous (no cookies, no IP addresses), recorded by the Worker per day (US Eastern).
import { html, mount, $ } from '../core/dom.js';
import { icon, stat, card, empty, bars, pageHead, tabs } from '../components/ui.js';
import * as db from '../services/db.js';
import { today, addDays, number, fmtWeekday, downloadCsv } from '../core/format.js';

const pageName = (k) => (k === 'home' ? 'Home' : `/${k.replace(/_/g, '/')}`);
const REGION = typeof Intl.DisplayNames === 'function' ? new Intl.DisplayNames(['en'], { type: 'region' }) : null;
const country = (code) => { try { return code === 'XX' ? 'Unknown' : `${REGION?.of(code) || code}`; } catch { return code; } };
const flag = (code) => (/^[A-Z]{2}$/.test(code) && code !== 'XX' ? String.fromCodePoint(...[...code].map((c) => 127397 + c.charCodeAt(0))) : '🌐');
const sumMap = (rows, key) => { const out = {}; rows.forEach((x) => Object.entries(x[key] || {}).forEach(([k, v]) => { out[k] = (out[k] || 0) + v; })); return out; };
const top = (map, n = 10, fmt = (k) => k) => Object.entries(map).sort((a, b) => b[1] - a[1]).slice(0, n).map(([k, v]) => ({ label: fmt(k), value: v }));

export default async function analytics({ el, query }) {
  const root = el.appendChild(document.createElement('div'));
  const range = [7, 30, 90].includes(Number(query.days)) ? Number(query.days) : 30;
  const day = today();
  const from = addDays(day, -(range - 1));
  mount(root, html`
    ${pageHead({ title: 'Visitors & analytics', icon: 'chart-line', lede: 'Anonymous counts from the website: no cookies, no IP addresses. Google Analytics (Firebase) has deeper reports.', actions: html`<button class="btn" data-export>${icon('download')}Export CSV</button><a class="btn" href="https://analytics.google.com/" target="_blank" rel="noopener">${icon('external-link')}Google Analytics</a>` })}
    <div class="card card-flush" style="margin-bottom:14px"><div style="padding:0 12px">${tabs([['7', 'Last 7 days'], ['30', 'Last 30 days'], ['90', 'Last 90 days']], String(range))}</div></div>
    <div data-body><div class="loading"><div class="spinner"></div></div></div>`);
  root.addEventListener('click', (e) => { const t = e.target.closest('[data-tab]'); if (t) import('../core/router.js').then(({ navigate }) => navigate(`/admin/analytics?days=${t.dataset.tab}`)); });
  const body = $('[data-body]', root);

  let rows = [];
  try { rows = await db.list('analytics', { where: [['__name__', '>=', from]], limit: 100 }); } catch (err) { mount(body, empty({ icon: 'triangle-alert', title: 'Could not load analytics', text: err.message })); return; }
  const byDay = Object.fromEntries(rows.map((x) => [x.id, x]));
  const days = Array.from({ length: range }, (_, i) => addDays(from, i));
  const series = days.map((d) => ({ d, views: byDay[d]?.views || 0, visitors: byDay[d]?.visitors || 0 }));
  const t = rows.reduce((s, x) => ({ views: s.views + (x.views || 0), visitors: s.visitors + (x.visitors || 0), requests: s.requests + (x.requests || 0), subscribers: s.subscribers + (x.subscribers || 0), downloads: s.downloads + (x.downloads || 0), signups: s.signups + (x.signups || 0) }), { views: 0, visitors: 0, requests: 0, subscribers: 0, downloads: 0, signups: 0 });
  const prevFrom = addDays(from, -range);
  let prev = [];
  try { prev = await db.list('analytics', { where: [['__name__', '>=', prevFrom], ['__name__', '<', from]], limit: 100 }); } catch { /* optional */ }
  const prevVisitors = prev.reduce((s, x) => s + (x.visitors || 0), 0);
  const change = prevVisitors ? Math.round(((t.visitors - prevVisitors) / prevVisitors) * 100) : null;
  const max = Math.max(1, ...series.map((s) => s.views));
  const devices = sumMap(rows, 'devices');
  const totalDev = (devices.mobile || 0) + (devices.desktop || 0) || 1;
  const conv = t.visitors ? ((t.requests / t.visitors) * 100).toFixed(1) : '0.0';
  const todayRow = byDay[day] || {};
  const label = (d) => (range <= 30 ? d.slice(8) : (Number(d.slice(8)) % 7 === 1 ? d.slice(5).replace('-', '/') : ''));

  mount(body, html`
    <div class="stats">
      ${stat({ label: 'Visitors', value: number(t.visitors), icon: 'users', hint: change === null ? `${number(todayRow.visitors || 0)} today` : `${change >= 0 ? '▲' : '▼'} ${Math.abs(change)}% vs previous ${range} days` , tone: change > 0 ? 'ok' : '' })}
      ${stat({ label: 'Page views', value: number(t.views), icon: 'eye', hint: `${(t.views / Math.max(1, t.visitors)).toFixed(1)} pages per visit` })}
      ${stat({ label: 'Booking requests', value: number(t.requests), icon: 'calendar-heart', hint: `${conv}% of visitors` })}
      ${stat({ label: 'New subscribers', value: number(t.subscribers), icon: 'mail-check', hint: `${number(t.downloads)} eBook downloads` })}
      ${stat({ label: 'New client portals', value: number(t.signups), icon: 'contact' })}
    </div>
    ${card({ title: `Visitors · last ${range} days`, icon: 'chart-column', actions: html`<span class="legend"><span><i></i>Page views</span><span><i class="alt"></i>Visitors</span></span>`, body: html`
      <div class="chart ${range > 30 ? 'dense' : ''}">${series.map((s) => html`<div class="chart-col" title="${fmtWeekday(s.d)}: ${s.views} views, ${s.visitors} visitors"><div style="display:flex;gap:2px;align-items:flex-end;height:100%;width:100%;justify-content:center"><div class="chart-bar" style="height:${(s.views / max) * 100}%" data-v="${s.views} views"></div><div class="chart-bar alt" style="height:${(s.visitors / max) * 100}%" data-v="${s.visitors} visitors"></div></div><small>${label(s.d)}</small></div>`)}</div>` })}
    <div class="grid grid-2 mt">
      ${card({ title: 'Most visited pages', icon: 'globe', body: Object.keys(sumMap(rows, 'paths')).length ? bars(top(sumMap(rows, 'paths'), 12, pageName), number) : empty({ icon: 'globe', title: 'No visits yet' }) })}
      ${card({ title: 'Countries', icon: 'map', body: Object.keys(sumMap(rows, 'countries')).length ? bars(top(sumMap(rows, 'countries'), 12, (k) => `${flag(k)} ${country(k)}`), number) : empty({ icon: 'map', title: 'No country data yet' }) })}
    </div>
    <div class="grid grid-2 mt">
      ${card({ title: 'Where visitors come from', icon: 'link', body: Object.keys(sumMap(rows, 'refs')).length ? bars(top(sumMap(rows, 'refs'), 10, (k) => (k === 'direct' ? 'Direct / bookmarks' : k.replace(/_/g, '.'))), number) : empty({ icon: 'link', title: 'No referrers yet' }) })}
      ${card({ title: 'Devices', icon: 'smartphone', body: html`
        <div class="device-split"><div style="flex:${devices.mobile || 0}" class="dv-m"></div><div style="flex:${devices.desktop || 0}" class="dv-d"></div></div>
        <div class="row between mt"><span>${icon('smartphone')} Mobile <b>${Math.round(((devices.mobile || 0) / totalDev) * 100)}%</b> · ${number(devices.mobile || 0)}</span><span>${icon('monitor')} Desktop <b>${Math.round(((devices.desktop || 0) / totalDev) * 100)}%</b> · ${number(devices.desktop || 0)}</span></div>
        <p class="tiny muted mt">Today so far: ${number(todayRow.visitors || 0)} visitors · ${number(todayRow.views || 0)} page views.</p>` })}
    </div>`);

  root.querySelector('[data-export]').addEventListener('click', () => downloadCsv(`fusion-force-analytics-${from}-to-${day}.csv`, ['Day', 'Visitors', 'Page views', 'Booking requests', 'Subscribers', 'eBook downloads', 'Portal sign-ups'],
    days.map((d) => { const x = byDay[d] || {}; return [d, x.visitors || 0, x.views || 0, x.requests || 0, x.subscribers || 0, x.downloads || 0, x.signups || 0]; })));
}
