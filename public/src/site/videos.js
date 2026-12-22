// /videos: the whole video collection, with the player on top.
import { html } from '../core/dom.js';
import { icon } from '../components/ui.js';
import { sitePage, pageHero, ctaBand } from './layout.js';
import { videoSection, bindVideo, pickAttrs, posterOf, listVideos } from './video.js';
import { fmtDate } from '../core/format.js';

export default async function videos({ el, path }) {
  const page = await sitePage(el, path, (c) => {
    const list = listVideos(c.videos);
    return html`
      ${pageHero({ person: false, eyebrow: 'Video collection', title: 'Watch Every Episode', text: 'Honest conversations on leadership, identity and building a life on your own terms.', crumbs: [[null, 'Videos']] })}
      ${videoSection(c.videos, c.site, { gallery: true })}
      <section class="site-sec">
        <div class="site-wrap">
          <div class="sec-head reveal"><span class="eyebrow">The collection</span><h2>All videos</h2></div>
          <div class="vs-cards">${list.map((v, i) => html`
            <button class="vs-card reveal ${i ? '' : 'on'}" style="--d-delay:${(i % 4) * 0.06}s" ${pickAttrs(v)}>
              <span class="vs-card-art"><img src="${posterOf(v)}" alt="" loading="lazy" data-fallback="${v.youtubeId}"><i>${icon('play')}</i></span>
              <b>${v.title}</b><small>${v.addedAt ? fmtDate(v.addedAt) : ''}</small>
            </button>`)}</div>
        </div>
      </section>
      ${ctaBand()}`;
  });
  const stop = bindVideo(page.root, page.reduced);
  return () => { stop(); page.cleanup(); };
}
