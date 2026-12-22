// /media: press features, the photo gallery and the Expressions fireside chat album.
import { html, $$ } from '../core/dom.js';
import { icon } from '../components/ui.js';
import { sitePage, pageHero, ctaBand, pressCard } from './layout.js';
import { videoSection, bindVideo } from './video.js';

const tile = (g, i) => html`
  <button class="mosaic-item m${i % 6} reveal-scale" style="--d-delay:${(i % 3) * 0.06}s" data-zoom="${g.image}" data-title="${g.title}" data-caption="${g.caption || ''}" data-album="${g.album || 'moments'}">
    <img src="${g.image}" alt="${g.title}" loading="lazy"><span class="mosaic-cap"><b>${g.title}</b>${g.caption ? html`<small>${g.caption}</small>` : ''}</span><span class="mosaic-zoom">${icon('zoom-in')}</span>
  </button>`;

export default async function media({ el, path }) {
  const page = await sitePage(el, path, (c) => {
    const { press, gallery, site } = c;
    const albums = [...new Set(gallery.map((g) => g.album || 'moments'))];
    const name = (a) => ({ moments: 'Moments of impact', expressions: 'Expressions' }[a] || a.replace(/-/g, ' '));
    return html`
      ${pageHero({ eyebrow: 'Media & press', title: 'Media Features & Appearances', text: 'Pamela is an internationally recognised voice whose expertise has been featured across television, radio and podcast platforms in the United States, South Africa and St. Lucia.', crumbs: [[null, 'Media']],
        aside: html`<div class="hours-mini"><h3>${icon('mic')}Media inquiries</h3><p><span>Email</span>${site.email}</p><p><span>Reply</span>Within 24 hours</p><a class="pill pill-light pill-sm" style="margin-top:12px" href="/contact?type=media">Request an interview</a></div>` })}
      ${videoSection(c.videos, site)}
      <section class="site-sec">
        <div class="site-wrap">
          <div class="sec-head reveal"><span class="eyebrow">Featured on</span><h2>Television, Radio & Podcasts</h2></div>
          <div class="press-grid">${press.map((p, i) => pressCard(p, i))}</div>
        </div>
      </section>
      <section class="stats-band media-band">
        <div class="site-wrap">
          <div class="media-copy reveal"><span class="eyebrow eyebrow-gold">${icon('shield-check')}Why media outlets trust Pamela</span><p>Pamela brings a unique blend of global experience, hospitality expertise and transformational leadership insight. Her ability to communicate with clarity, confidence and cultural awareness makes her a powerful voice in conversations that matter.</p></div>
          <div class="stats-row">${(site.media.highlights || []).slice(0, 4).map((h, i) => html`<div class="stat-cell reveal" style="--d-delay:${i * 0.08}s"><span class="stat-ic">${icon(h.icon || 'star')}</span><b data-count="${h.value}" data-suffix="${h.suffix || ''}">0</b><span>${h.label}</span></div>`)}</div>
        </div>
      </section>
      <section class="site-sec tint" id="gallery">
        <div class="site-wrap">
          <div class="sec-head reveal"><span class="eyebrow">Gallery</span><h2>Moments of Impact & Inspiration</h2><p class="sec-text">Capturing Pamela's transformative speaking engagements, leadership trainings and the Expressions fireside chats.</p></div>
          ${albums.length > 1 ? html`<div class="cat-chips reveal"><button class="cat-chip on" data-album-filter="">All</button>${albums.map((a) => html`<button class="cat-chip" data-album-filter="${a}">${name(a)}</button>`)}</div>` : ''}
          <div class="mosaic mosaic-all" data-mosaic>${gallery.map(tile)}</div>
        </div>
      </section>
      ${ctaBand('Book Pamela for your show or podcast', 'Expert commentary on confidence, leadership, hospitality and global travel.')}`;
  });
  page.on(page.root, 'click', (e) => {
    const f = e.target.closest('[data-album-filter]');
    if (!f) return;
    $$('[data-album-filter]', page.root).forEach((b) => b.classList.toggle('on', b === f));
    $$('[data-mosaic] [data-album]', page.root).forEach((t) => { t.hidden = Boolean(f.dataset.albumFilter) && t.dataset.album !== f.dataset.albumFilter; });
  });
  const stopVideo = bindVideo(page.root, page.reduced);
  return () => { stopVideo(); page.cleanup(); };
}
