// /speaking: every speaking, training and support offering.
import { html } from '../core/dom.js';
import { icon } from '../components/ui.js';
import { sitePage, pageHero, ctaBand, faqList, partnerStrip } from './layout.js';

export default async function speaking({ el, path }) {
  const page = await sitePage(el, path, (c) => html`
    ${pageHero({ eyebrow: 'Speaking & training', title: 'Keynotes, Training & Support', text: 'Every engagement is designed around your theme, your audience and the outcome you want them to walk away with. Virtual or in person.', crumbs: [[null, 'Speaking']],
      aside: html`<div class="hours-mini"><h3>${icon('calendar-heart')}Booking</h3><p><span>Working days</span>${c.site.workingDays}</p><p><span>Reply</span>Within 24 hours</p><p><span>Delivery</span>Virtual or in person</p><a class="pill pill-light pill-sm" style="margin-top:12px" href="/contact">Request a date</a></div>` })}
    <section class="site-sec">
      <div class="site-wrap">
        <div class="svc-grid">${c.services.map((s, i) => html`
          <a class="svc-card reveal" style="--d-delay:${(i % 3) * 0.07}s" href="/speaking/${s.slug || s.id}">
            <span class="svc-ic">${icon(s.icon || 'star')}</span>
            <h3>${s.name}</h3>
            <p>${s.summary}</p>
            <div class="q-tags">${(s.topics || []).slice(0, 3).map((t) => html`<span>${t}</span>`)}</div>
            <span class="svc-more">Explore${icon('arrow-right')}</span>
          </a>`)}</div>
      </div>
    </section>
    <section class="site-sec" style="padding-top:0">${partnerStrip(c.partners, { kinds: ['client', 'affiliation'] })}</section>
    <section class="site-sec tint">
      <div class="site-wrap"><div class="sec-head reveal"><span class="eyebrow">Questions</span><h2>Booking FAQs</h2></div>${faqList(c.faqs)}</div>
    </section>
    ${ctaBand()}`);
  return page.cleanup;
}
