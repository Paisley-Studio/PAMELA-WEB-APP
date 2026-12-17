// /events: upcoming and past events (Own The Room Symposium, Expressions…).
import { html } from '../core/dom.js';
import { icon } from '../components/ui.js';
import { sitePage, pageHero, ctaBand } from './layout.js';
import { eventDate, safeUrl } from '../services/content.js';

export const eventCard = (e, i = 0) => {
  const d = eventDate(e.date);
  return html`
  <a class="event-card reveal" style="--d-delay:${(i % 3) * 0.07}s" href="/events/${e.slug || e.id}">
    <div class="ev-cover">${e.image ? html`<img src="${e.image}" alt="" loading="lazy">` : icon('calendar-days')}
      ${d ? html`<span class="ev-date ${d.past ? 'past' : ''}"><b>${d.day}</b><small>${d.mon}</small></span>` : html`<span class="ev-date series"><b>${icon('repeat')}</b><small>Series</small></span>`}</div>
    <div class="ev-body">
      <span class="news-meta">${d ? (d.past ? `Past event · ${d.year}` : d.long) : 'Recurring gatherings'}</span>
      <h3>${e.title}</h3>
      ${e.subtitle ? html`<p class="ev-sub">${e.subtitle}</p>` : ''}
      <p>${e.summary}</p>
      <div class="ev-meta">${icon('map-pin')}${e.venue}${e.city ? `, ${e.city}` : ''}${e.time ? html` · ${icon('clock')}${e.time}` : ''}</div>
      <span class="svc-more">${d && !d.past && safeUrl(e.registerUrl) ? 'Details & registration' : 'Learn more'}${icon('arrow-right')}</span>
    </div>
  </a>`;
};

export default async function events({ el, path }) {
  const page = await sitePage(el, path, (c) => {
    const upcoming = c.events.filter((e) => !eventDate(e.date)?.past);
    const past = c.events.filter((e) => eventDate(e.date)?.past);
    return html`
      ${pageHero({ eyebrow: 'Events', title: 'Experiences That Transform', text: 'Symposiums, fireside chats and leadership gatherings where women and leaders reclaim their voice and own every room they enter.', crumbs: [[null, 'Events']] })}
      <section class="site-sec">
        <div class="site-wrap">
          <div class="sec-head reveal"><span class="eyebrow">Upcoming & ongoing</span><h2>Join Pamela</h2></div>
          <div class="event-grid">${upcoming.map((e, i) => eventCard(e, i))}</div>
          ${upcoming.length ? '' : html`<p class="center sec-text" style="margin:auto">New dates are announced soon. Subscribe to the newsletter to hear first.</p>`}
        </div>
      </section>
      ${past.length ? html`<section class="site-sec tint"><div class="site-wrap"><div class="sec-head reveal"><span class="eyebrow">Archive</span><h2>Past Events</h2></div><div class="event-grid">${past.map((e, i) => eventCard(e, i))}</div></div></section>` : ''}
      ${ctaBand('Host Pamela at your event', 'Bring the Own The Room experience, a keynote or a fireside chat to your organisation.')}`;
  });
  return page.cleanup;
}
