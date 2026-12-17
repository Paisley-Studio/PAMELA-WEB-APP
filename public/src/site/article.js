// /insights/:id: one article.
import { html } from '../core/dom.js';
import { icon } from '../components/ui.js';
import { sitePage, pageHero, ctaBand } from './layout.js';
import { fmtDate } from '../core/format.js';
import { richBlocks } from '../services/content.js';
import { applyHead } from '../core/head.js';
import * as db from '../services/db.js';
import { available } from '../services/firebase.js';

export default async function article({ el, path, params }) {
  let post = null;
  if (available) { try { post = await db.get('posts', params.id); } catch { post = null; } }
  if (post && !post.published) post = null;
  const page = await sitePage(el, path, () => (post ? html`
    ${pageHero({ eyebrow: post.category || 'Insight', title: post.title, text: `${fmtDate(post.publishedAt)} · By Pamela Robinson`, crumbs: [['/insights', 'Insights'], [null, post.title]] })}
    <section class="site-sec" style="padding-top:20px">
      <article class="article reveal">
        ${post.cover ? html`<div class="article-cover"><img src="${post.cover}" alt=""></div>` : ''}
        <div class="article-body">${richBlocks(post.body || post.summary).map((b) => (b.type === 'h' ? html`<h2>${b.text}</h2>` : b.type === 'li' ? html`<p class="li">${icon('circle-check')}${b.text}</p>` : html`<p>${b.text}</p>`))}</div>
        <div class="row row-wrap" style="margin-top:30px"><a class="pill pill-outline" href="/insights">${icon('arrow-left')}All insights</a><a class="pill" href="/contact">Book Pamela</a></div>
      </article>
    </section>
    ${ctaBand()}` : html`<section class="site-sec" style="padding-top:150px"><div class="site-wrap center"><h1>Article not found</h1><p class="sec-text" style="margin:12px auto 24px">It may have been moved or unpublished.</p><a class="pill" href="/insights">All insights</a></div></section>`));
  if (post) applyHead(path, { title: `${post.title} · Fusion Force`, description: post.summary || '' });
  return page.cleanup;
}
