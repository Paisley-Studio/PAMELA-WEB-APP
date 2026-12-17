// Any unknown address.
import { html } from '../core/dom.js';
import { icon } from '../components/ui.js';
import { sitePage } from './layout.js';

export default async function notFound({ el, path }) {
  document.title = 'Page not found · Fusion Force';
  const page = await sitePage(el, path, () => html`
    <section class="page-hero" style="min-height:70vh;display:grid;align-items:center">
      <div class="hero-blob" aria-hidden="true"></div>
      <div class="site-wrap center" style="position:relative;z-index:1">
        <span class="eyebrow load-up">Error 404</span>
        <h1 class="load-up" style="--d-delay:.1s">This room is empty</h1>
        <p class="load-up" style="--d-delay:.16s;margin:0 auto 26px">The page you were looking for has moved or never existed. Let's get you somewhere inspiring.</p>
        <div class="row row-wrap load-up" style="justify-content:center;--d-delay:.22s"><a class="pill" href="/">${icon('house')}Home</a><a class="pill pill-outline" href="/speaking">Speaking</a><a class="pill pill-outline" href="/contact">Book Pamela</a></div>
      </div>
    </section>`);
  return page.cleanup;
}
