// /testimonials: every testimonial, plus clients and partners.
import { html } from '../core/dom.js';
import { icon } from '../components/ui.js';
import { sitePage, pageHero, ctaBand, partnerStrip } from './layout.js';

export default async function testimonials({ el, path }) {
  const page = await sitePage(el, path, (c) => html`
    ${pageHero({ eyebrow: 'Kind words', title: 'What Audiences & Clients Say', text: 'From conference stages to boardrooms and fireside chats, here is what people say after working with Pamela.', crumbs: [[null, 'Testimonials']] })}
    <section class="site-sec" style="padding-top:10px">
      <div class="site-wrap tm-grid">${c.testimonials.map((t, i) => html`
        <figure class="tm-card reveal" style="--d-delay:${(i % 3) * 0.07}s">
          <span class="tm-quote">${icon('quote')}</span>
          <blockquote>${t.quote}</blockquote>
          <figcaption><span class="avatar">${t.photo ? html`<img src="${t.photo}" alt="" loading="lazy">` : String(t.name || '?').split(/\s+/).slice(0, 2).map((w) => w[0]).join('')}</span><span><b>${t.name}</b><small>${[t.role, t.company].filter(Boolean).join(' · ')}</small></span></figcaption>
        </figure>`)}</div>
    </section>
    <section class="site-sec tint">${partnerStrip(c.partners)}</section>
    ${ctaBand('Become the next success story', 'Tell us about your team or event and Pamela will design an experience they remember.')}`);
  return page.cleanup;
}
