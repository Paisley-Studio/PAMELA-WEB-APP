// /books: Scripting With Faith (paid) and the free eBook Lead With a Heart (newsletter gift).
import { html } from '../core/dom.js';
import { icon } from '../components/ui.js';
import { sitePage, pageHero, ctaBand, subscribeForm } from './layout.js';
import { safeUrl } from '../services/content.js';

export default async function books({ el, path }) {
  const page = await sitePage(el, path, (c) => {
    const { books, site } = c;
    return html`
      ${pageHero({ eyebrow: 'Books', title: 'Words to Lead and Dream By', text: 'Faith-filled, heart-centred guides from Pamela M. Robinson to help you script the life and leadership you were meant for.', crumbs: [[null, 'Books']] })}
      ${books.map((b, i) => html`
        <section class="site-sec ${i % 2 ? 'tint' : ''}">
          <div class="site-wrap book-show ${i % 2 ? 'flip' : ''}">
            <div class="book-art reveal-left"><span class="book-glow"></span><img src="${b.cover}" alt="${b.title} by ${b.author}" loading="lazy"></div>
            <div class="reveal-right">
              <span class="eyebrow">${b.featured ? 'New release' : 'Book'}</span>
              <h2 class="sec-title">${b.title}</h2>
              ${b.subtitle ? html`<p class="book-sub">${b.subtitle}</p>` : ''}
              <p class="book-by">${icon('feather')}By <b>${b.author}</b></p>
              <p class="sec-text">${b.summary}</p>
              ${(b.features || []).length ? html`<div class="book-feats">${b.features.map((f) => html`<div>${icon(f.icon || 'star')}<b>${f.value}</b><span>${f.label}</span></div>`)}</div>` : ''}
              <div class="row row-wrap" style="margin-top:22px">${safeUrl(b.buyUrl) ? html`<a class="pill pill-gold pill-shine" href="${safeUrl(b.buyUrl)}" target="_blank" rel="noopener">${icon('shopping-bag')}Get your copy${b.price ? ` · ${b.price}` : ''}</a>` : ''}<a class="pill pill-outline" href="/contact?type=other">Bulk & event orders</a></div>
              ${(b.badges || []).length ? html`<div class="q-tags" style="margin-top:16px">${b.badges.map((x) => html`<span>${x}</span>`)}</div>` : ''}
            </div>
          </div>
        </section>`)}
      <section class="site-sec ${books.length % 2 ? 'tint' : ''}" id="free-ebook">
        <div class="site-wrap news-block reveal-scale">
          <div class="nb-art"><img src="${site.ebook.cover}" alt="${site.ebook.title} eBook cover" loading="lazy"><span class="nb-gift">${icon('gift')}Free</span></div>
          <div class="nb-copy">
            <span class="eyebrow eyebrow-gold">Free eBook</span>
            <h2><span>${site.ebook.title}</span>: ${site.ebook.subtitle}</h2>
            <p>${site.ebook.text}</p>
            ${subscribeForm('books')}
          </div>
        </div>
      </section>
      ${ctaBand()}`;
  });
  return page.cleanup;
}
