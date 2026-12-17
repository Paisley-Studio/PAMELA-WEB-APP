// /expressions: the Expressions fireside chat series, the HonourHer Expressions Club, photos and sponsors.
import { html, $ } from '../core/dom.js';
import { icon } from '../components/ui.js';
import { sitePage, pageHero, ctaBand, photoSlider, bindSliders, partnerStrip, subscribeForm } from './layout.js';
import { safeUrl } from '../services/content.js';

export default async function expressions({ el, path }) {
  const page = await sitePage(el, path, (c) => {
    const x = c.site.expressions;
    const photos = c.gallery.filter((g) => g.album === 'expressions');
    const sponsors = c.partners.filter((p) => ['sponsor', 'partner'].includes(p.kind));
    const ev = c.events.find((e) => /expressions/i.test(e.slug || e.id || e.title));
    return html`
      ${pageHero({ eyebrow: x.eyebrow, title: x.title, text: x.subtitle, crumbs: [[null, 'Expressions']],
        aside: html`<div class="hours-mini"><h3>${icon('messages-square')}Join the circle</h3><p><span>Format</span>Brunches & luncheons</p><p><span>For</span>Women leaders</p><p><span>Where</span>Lehigh Valley, PA</p><a class="pill pill-light pill-sm" style="margin-top:12px" href="/contact?type=other&topic=expressions">Express interest</a></div>` })}
      <section class="site-sec" style="padding-top:10px">
        <div class="site-wrap">${photoSlider(photos)}${x.photoCredit ? html`<p class="center tiny" style="color:var(--site-muted);margin-top:10px">${x.photoCredit}</p>` : ''}</div>
      </section>
      <section class="site-sec tint">
        <div class="site-wrap about-grid">
          <div class="reveal-left">
            <span class="eyebrow">The series</span>
            <h2 class="sec-title">Real conversations. Genuine connection.</h2>
            <p class="sec-text">${x.text}</p>
            <ul class="check-grid"><li>${icon('heart')}Seen and heard</li><li>${icon('messages-square')}Honest stories</li><li>${icon('sparkles')}Courageous questions</li><li>${icon('users-round')}Lasting bonds</li></ul>
          </div>
          <div class="ex-feature reveal-right">
            <img src="${x.cover}" alt="Women at an Expressions fireside chat with Pamela Robinson" loading="lazy">
            <span class="ex-quote">${icon('quote')}<b>A safe haven for women to be seen, heard and authentically themselves.</b></span>
          </div>
        </div>
      </section>
      <section class="site-sec">
        <div class="site-wrap club">
          <div class="club-card reveal-scale">
            <span class="eyebrow eyebrow-gold">${icon('crown')}Women-only initiative</span>
            <h2>The HonourHer Expressions Club</h2>
            <p>${x.club}</p>
            <div class="row row-wrap" style="margin-top:20px"><a class="pill pill-gold pill-shine" href="/contact?type=other&topic=expressions">${icon('heart-handshake')}I'd like to join</a>${ev ? html`<a class="pill pill-light" href="/events/${ev.slug || ev.id}">Upcoming gatherings</a>` : ''}</div>
          </div>
        </div>
      </section>
      ${x.video && safeUrl(x.video) ? html`<section class="site-sec tint"><div class="site-wrap"><div class="sec-head reveal"><span class="eyebrow">Watch</span><h2>Inside Expressions</h2></div><video class="ex-video reveal" src="${safeUrl(x.video)}" controls preload="metadata" playsinline poster="${x.cover}"></video></div></section>` : ''}
      ${sponsors.length ? html`<section class="site-sec tint">${partnerStrip(sponsors, { title: 'Thank you to our sponsors and partners', eyebrow: 'Sponsors' })}
        <p class="center sec-text" style="margin:16px auto 0">Interested in sponsoring an Expressions gathering? <a href="/contact?type=other&topic=sponsorship">Let's talk</a>.</p></section>` : ''}
      <section class="site-sec" id="newsletter">
        <div class="site-wrap news-block reveal-scale">
          <div class="nb-art"><img src="${c.site.ebook.cover}" alt="${c.site.ebook.title} eBook cover" loading="lazy"><span class="nb-gift">${icon('gift')}Free</span></div>
          <div class="nb-copy"><span class="eyebrow eyebrow-gold">Never miss a gathering</span><h2>Get the next Expressions date in your inbox</h2><p>${c.site.ebook.text}</p>${subscribeForm('expressions')}</div>
        </div>
      </section>
      ${ctaBand('Host an Expressions gathering', 'Bring a fireside chat with Pamela to your women\'s network, company or community.')}`;
  });
  const stop = bindSliders(page.root, page.reduced);
  return () => { stop(); page.cleanup(); };
}
