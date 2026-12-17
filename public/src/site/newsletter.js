// /newsletter: subscribe (with the free eBook) and the archive of past issues.
import { html } from '../core/dom.js';
import { icon } from '../components/ui.js';
import { sitePage, pageHero, ctaBand, subscribeForm } from './layout.js';
import { safeUrl } from '../services/content.js';

const monthName = (m) => { if (!/^\d{4}-\d{2}$/.test(m || '')) return ''; const [y, mo] = m.split('-').map(Number); return new Date(y, mo - 1, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }); };

export default async function newsletter({ el, path }) {
  const page = await sitePage(el, path, (c) => {
    const { site, newsletters } = c;
    return html`
      ${pageHero({ eyebrow: 'Stay informed', title: site.newsletter.title, text: site.newsletter.subtitle, crumbs: [[null, 'Newsletter']] })}
      <section class="site-sec" style="padding-top:10px">
        <div class="site-wrap news-block reveal-scale">
          <div class="nb-art"><img src="${site.ebook.cover}" alt="${site.ebook.title} eBook cover" loading="lazy"><span class="nb-gift">${icon('gift')}Free</span></div>
          <div class="nb-copy">
            <span class="eyebrow eyebrow-gold">Join the community</span>
            <h2>Subscribe and get <span>"${site.ebook.title}"</span> free</h2>
            <ul class="nb-list">${(site.newsletter.benefits || []).map((b) => html`<li>${icon('check')}${b}</li>`)}</ul>
            ${subscribeForm('newsletter-page')}
          </div>
        </div>
      </section>
      <section class="site-sec tint">
        <div class="site-wrap">
          <div class="sec-head reveal"><span class="eyebrow">Archive</span><h2>Past Issues</h2></div>
          <div class="issue-grid">${newsletters.map((n, i) => html`
            <article class="issue reveal" style="--d-delay:${(i % 3) * 0.07}s">
              <button class="issue-cover" data-zoom="${n.cover}" data-title="${n.title}">${n.cover ? html`<img src="${n.cover}" alt="${n.title}" loading="lazy">` : icon('newspaper')}</button>
              <div class="issue-body">
                <span class="news-meta">${monthName(n.month)}</span>
                <h3>${n.title}</h3>
                <p>${n.summary || ''}</p>
                ${safeUrl(n.pdf) ? html`<a class="pill pill-sm" href="${safeUrl(n.pdf)}" target="_blank" rel="noopener">${icon('download')}Read the PDF</a>` : ''}
              </div>
            </article>`)}</div>
        </div>
      </section>
      ${ctaBand()}`;
  });
  return page.cleanup;
}
