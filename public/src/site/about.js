// /about: Pamela's story, philosophy, credentials and values.
import { html } from '../core/dom.js';
import { icon } from '../components/ui.js';
import { sitePage, pageHero, ctaBand, testimonialTrack, socialLinks } from './layout.js';
import { richBlocks } from '../services/content.js';

const VALUES = [
  ['heart', 'Heart-centred', 'Leadership rooted in emotional intelligence, empathy and authentic connection.'],
  ['crown', 'Presence', 'Carrying yourself with grounded expression, so your presence speaks before you do.'],
  ['globe', 'Global perspective', 'Lessons from teams across the Caribbean, Asia, Africa, Europe and North America.'],
  ['feather', 'Faith & purpose', 'Aligning heart, mind and spirit to script the life and leadership you were meant for.'],
];

export default async function about({ el, path }) {
  const page = await sitePage(el, path, (c) => {
    const { site, testimonials } = c;
    const a = site.about;
    return html`
      ${pageHero({ eyebrow: 'About Pamela', title: `${site.person}, ${site.title}`, text: a.intro, crumbs: [[null, 'About']],
        aside: html`<div class="hours-mini"><h3>${icon('user-round')}At a glance</h3>${(a.bullets || []).map((b) => html`<p><span>${icon('check')}</span>${b}</p>`)}<div class="socials light">${socialLinks(site.socials)}</div></div>` })}
      <section class="site-sec">
        <div class="site-wrap about-grid about-story">
          <div class="about-photos reveal-left">
            <img class="ap-main" src="${a.photo}" alt="${site.person}" loading="lazy">
            ${a.photo2 ? html`<img class="ap-second" src="${a.photo2}" alt="${site.person} on stage" loading="lazy">` : ''}
          </div>
          <div class="prose reveal-right">
            ${richBlocks(a.text).map((b) => (b.type === 'h' ? html`<h3>${b.text}</h3>` : b.type === 'li' ? html`<p class="li">${icon('circle-check')}${b.text}</p>` : html`<p>${b.text}</p>`))}
            <div class="row row-wrap" style="margin-top:24px"><a class="pill" href="/contact">${icon('calendar-heart')}Book Pamela</a><a class="pill pill-outline" href="/speaking">Speaking topics</a></div>
          </div>
        </div>
      </section>
      <section class="site-sec tint">
        <div class="site-wrap">
          <div class="sec-head reveal"><span class="eyebrow">What guides her work</span><h2>Values & Approach</h2></div>
          <div class="plat-grid">${VALUES.map(([ic, t, d], i) => html`<div class="plat reveal" style="--d-delay:${i * 0.07}s"><span class="plat-icon">${icon(ic)}</span><h3>${t}</h3><p>${d}</p></div>`)}</div>
        </div>
      </section>
      <section class="stats-band">
        <div class="site-wrap stats-row">
          ${(site.media.highlights || []).slice(0, 4).map((h, i) => html`<div class="stat-cell reveal" style="--d-delay:${i * 0.08}s"><span class="stat-ic">${icon(h.icon || 'star')}</span><b data-count="${h.value}" data-suffix="${h.suffix || ''}">0</b><span>${h.label}</span></div>`)}
        </div>
      </section>
      <section class="site-sec">
        <div class="site-wrap"><div class="sec-head reveal"><span class="eyebrow">Kind words</span><h2>What Audiences Say</h2></div></div>
        ${testimonialTrack(testimonials)}
      </section>
      ${ctaBand()}`;
  });
  return page.cleanup;
}
