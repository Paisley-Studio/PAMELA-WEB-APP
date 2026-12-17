// /insights: articles "From Pamela's Desk".
import { html } from '../core/dom.js';
import { icon } from '../components/ui.js';
import { sitePage, pageHero, ctaBand, subscribeForm } from './layout.js';
import { fmtDate } from '../core/format.js';

export default async function insights({ el, path }) {
  const page = await sitePage(el, path, (c) => html`
    ${pageHero({ eyebrow: 'Insights', title: 'From Pamela\'s Desk', text: 'Reflections on leadership, confidence, identity, faith and hospitality.', crumbs: [[null, 'Insights']] })}
    <section class="site-sec">
      <div class="site-wrap">
        ${c.posts.length ? html`<div class="news-grid">${c.posts.map((n, i) => html`
          <a class="news-card reveal" style="--d-delay:${(i % 3) * 0.08}s" href="/insights/${n.id}">
            <div class="news-cover">${n.cover ? html`<img src="${n.cover}" alt="" loading="lazy">` : icon('feather')}</div>
            <div class="news-body"><span class="news-meta">${fmtDate(n.publishedAt)}${n.category ? ` · ${n.category}` : ''}</span><h3>${n.title}</h3><p>${n.summary || ''}</p></div>
          </a>`)}</div>`
        : html`<div class="news-block reveal-scale"><div class="nb-copy" style="grid-column:1/-1;text-align:center;align-items:center"><span class="eyebrow eyebrow-gold">Coming soon</span><h2>The first articles are being written</h2><p>Subscribe and they will land in your inbox, together with the free eBook.</p>${subscribeForm('insights')}</div></div>`}
      </div>
    </section>
    ${ctaBand()}`);
  return page.cleanup;
}
