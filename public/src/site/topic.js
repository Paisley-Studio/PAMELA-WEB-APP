// /speaking/:slug: one offering with its topics and a booking side card.
import { html } from '../core/dom.js';
import { icon } from '../components/ui.js';
import { sitePage, pageHero, ctaBand, testimonialTrack } from './layout.js';
import { richBlocks } from '../services/content.js';
import { applyHead } from '../core/head.js';

export default async function topic({ el, path, params, navigate }) {
  let found = null;
  const page = await sitePage(el, path, (c) => {
    const s = c.services.find((x) => (x.slug || x.id) === params.slug);
    found = s;
    if (!s) return html`<section class="site-sec" style="padding-top:140px"><div class="site-wrap center"><h1>Not found</h1><p class="sec-text" style="margin:12px auto 24px">This offering has moved.</p><a class="pill" href="/speaking">All services</a></div></section>`;
    const others = c.services.filter((x) => x !== s).slice(0, 4);
    return html`
      ${pageHero({ eyebrow: 'Speaking & training', title: s.name, text: s.summary, crumbs: [['/speaking', 'Speaking'], [null, s.name]] })}
      <section class="site-sec">
        <div class="site-wrap detail">
          <div class="detail-main reveal">
            <span class="eyebrow">Overview</span>
            <h2>What to expect</h2>
            ${richBlocks(s.body || s.summary).map((b) => (b.type === 'h' ? html`<h3 style="margin-top:18px">${b.text}</h3>` : html`<p>${b.text}</p>`))}
            ${(s.topics || []).length ? html`<h3 style="margin-top:28px">Popular topics</h3><ul class="ticks">${s.topics.map((t) => html`<li>${icon('circle-check')}${t}</li>`)}</ul>` : ''}
          </div>
          <aside class="side-card reveal-right">
            <span class="svc-ic">${icon(s.icon || 'star')}</span>
            <h3>Book ${s.name.toLowerCase()}</h3>
            <div class="side-row"><span class="q-icon">${icon('video')}</span><div><b>Virtual or in person</b><span>Flexible delivery options</span></div></div>
            <div class="side-row"><span class="q-icon">${icon('clock')}</span><div><b>Reply within 24 hours</b><span>${c.site.workingDays}</span></div></div>
            <div class="side-row"><span class="q-icon">${icon('target')}</span><div><b>Tailored to you</b><span>Built around your theme</span></div></div>
            <a class="pill" href="/contact?type=${encodeURIComponent(s.slug || s.id)}">${icon('calendar-heart')}Request a date</a>
            <a class="pill pill-outline" href="mailto:${c.site.email}?subject=${encodeURIComponent(s.name)}">${icon('mail')}Email Pamela</a>
          </aside>
        </div>
      </section>
      <section class="site-sec tint">
        <div class="site-wrap"><div class="sec-head reveal"><span class="eyebrow">Kind words</span><h2>What Audiences Say</h2></div></div>
        ${testimonialTrack(c.testimonials)}
      </section>
      ${others.length ? html`<section class="site-sec"><div class="site-wrap"><div class="sec-head reveal"><span class="eyebrow">More</span><h2>Other Ways to Work Together</h2></div>
        <div class="svc-grid">${others.map((o, i) => html`<a class="svc-card reveal" style="--d-delay:${i * 0.06}s" href="/speaking/${o.slug || o.id}"><span class="svc-ic">${icon(o.icon || 'star')}</span><h3>${o.name}</h3><p>${o.summary}</p><span class="svc-more">Explore${icon('arrow-right')}</span></a>`)}</div></div></section>` : ''}
      ${ctaBand()}`;
  });
  if (found) applyHead(path, { title: `${found.name} · Pamela Robinson`, description: found.summary });
  else setTimeout(() => navigate('/speaking', { replace: true }), 2500);
  return page.cleanup;
}
