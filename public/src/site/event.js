// /events/:slug: one event with a live countdown and registration.
import { html, $ } from '../core/dom.js';
import { icon } from '../components/ui.js';
import { sitePage, pageHero, ctaBand } from './layout.js';
import { eventDate, safeUrl, richBlocks } from '../services/content.js';
import { applyHead } from '../core/head.js';

export default async function event({ el, path, params }) {
  let ev = null;
  const page = await sitePage(el, path, (c) => {
    ev = c.events.find((x) => (x.slug || x.id) === params.slug);
    if (!ev) return html`<section class="site-sec" style="padding-top:140px"><div class="site-wrap center"><h1>Event not found</h1><p class="sec-text" style="margin:12px auto 24px">It may have finished or moved.</p><a class="pill" href="/events">All events</a></div></section>`;
    const d = eventDate(ev.date);
    const reg = safeUrl(ev.registerUrl);
    return html`
      ${pageHero({ eyebrow: d ? (d.past ? 'Past event' : 'Signature event') : 'Series', title: ev.title, text: ev.subtitle, crumbs: [['/events', 'Events'], [null, ev.title]],
        aside: html`<div class="hours-mini"><h3>${icon('calendar-days')}${d ? d.long : 'Recurring'}</h3>${ev.time ? html`<p><span>Time</span>${ev.time}</p>` : ''}<p><span>Venue</span>${ev.venue}</p>${ev.city ? html`<p><span>City</span>${ev.city}</p>` : ''}
          ${d && !d.past ? html`<div class="countdown" data-countdown="${ev.date}"><div><b data-cd="d">-</b><small>days</small></div><div><b data-cd="h">-</b><small>hrs</small></div><div><b data-cd="m">-</b><small>min</small></div></div>` : ''}
          ${reg && d && !d.past ? html`<a class="pill pill-gold pill-sm" style="margin-top:12px" href="${reg}" target="_blank" rel="noopener">${icon('ticket')}Register now</a>` : ''}</div>` })}
      <section class="site-sec">
        <div class="site-wrap detail">
          <div class="detail-main reveal">
            <span class="eyebrow">About the event</span>
            <h2>${ev.subtitle || ev.title}</h2>
            ${ev.quote ? html`<blockquote class="pull">${icon('quote')}<span>${ev.quote}</span></blockquote>` : ''}
            ${richBlocks(ev.body || ev.summary).map((b) => (b.type === 'h' ? html`<h3>${b.text}</h3>` : html`<p>${b.text}</p>`))}
            ${(ev.tags || []).length ? html`<div class="q-tags" style="margin-top:20px">${ev.tags.map((t) => html`<span>${t}</span>`)}</div>` : ''}
          </div>
          <aside class="side-card reveal-right">
            ${ev.image ? html`<button class="ev-flyer" data-zoom="${ev.image}" data-title="${ev.title}"><img src="${ev.image}" alt="${ev.title}" loading="lazy"><span class="mosaic-zoom">${icon('zoom-in')}</span></button>` : ''}
            <div class="side-row"><span class="q-icon">${icon('calendar-days')}</span><div><b>${d ? d.long : 'Recurring gatherings'}</b><span>${ev.time || 'Dates announced to subscribers'}</span></div></div>
            <div class="side-row"><span class="q-icon">${icon('map-pin')}</span><div><b>${ev.venue}</b><span>${ev.city}</span></div></div>
            ${reg && !(d && d.past) ? html`<a class="pill" href="${reg}" target="_blank" rel="noopener">${icon('ticket')}Register now</a>` : html`<a class="pill" href="/contact?type=other">${icon('mail')}Ask about the next one</a>`}
            <p class="small center" style="color:var(--site-muted)">Presented by Fusion Force LLC</p>
          </aside>
        </div>
      </section>
      ${ctaBand('Bring this experience to your organisation', 'Pamela can tailor Own The Room or a fireside chat for your team, conference or community.')}`;
  });
  if (!ev) return page.cleanup;
  applyHead(path, { title: `${ev.title} · Fusion Force`, description: ev.summary });
  const cd = $('[data-countdown]', page.root);
  let timer = 0;
  if (cd) {
    const target = new Date(`${cd.dataset.countdown}T09:00:00-04:00`).getTime();
    const tick = () => {
      const s = Math.max(0, Math.floor((target - Date.now()) / 1000));
      $('[data-cd="d"]', cd).textContent = Math.floor(s / 86400);
      $('[data-cd="h"]', cd).textContent = Math.floor((s % 86400) / 3600);
      $('[data-cd="m"]', cd).textContent = Math.floor((s % 3600) / 60);
    };
    tick(); timer = setInterval(tick, 30_000);
  }
  return () => { clearInterval(timer); page.cleanup(); };
}
