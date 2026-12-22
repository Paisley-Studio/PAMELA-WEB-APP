// Shared chrome for every public page: header with navigation, mobile drawer, footer, back-to-top,
// scroll reveals, counters, newsletter forms and the photo lightbox.
import { html, raw, mount, $, $$, busy } from '../core/dom.js';
import { icon } from '../components/ui.js';
import { termsLabel } from '../components/terms.js';
import { themeIcon } from '../core/theme.js';
import { isStaff, isClient } from '../core/session.js';
import { content, safeUrl, telHref } from '../services/content.js';
import { api } from '../services/api.js';
import { available } from '../services/env.js';

const NAV = [['/', 'Home'], ['/about', 'About'], ['/speaking', 'Speaking'], ['/events', 'Events'], ['/expressions', 'Expressions'], ['/media', 'Media'], ['/books', 'Books'], ['/contact', 'Contact']];

export const logo = (cls = '') => html`<a class="site-logo ${cls}" href="/" aria-label="Fusion Force, home"><img src="/assets/brand/mark.svg" alt="Fusion Force logo" width="40" height="40"><span>Fusion<b>Force</b><small>Pamela Robinson</small></span></a>`;

const isActive = (href, path) => (href === '/' ? path === '/' : path === href || path.startsWith(`${href}/`));

const SOCIAL = { youtube: 'youtube', instagram: 'instagram', linkedin: 'linkedin', facebook: 'facebook', x: 'x-social' };
export const socialLinks = (socials = {}) => Object.entries(socials).filter(([, v]) => safeUrl(v)).map(([k, v]) => html`<a class="social" href="${safeUrl(v)}" target="_blank" rel="noopener noreferrer" aria-label="${k}" title="${k[0].toUpperCase() + k.slice(1)}">${icon(SOCIAL[k] || 'globe')}</a>`);

// Re-drawn by main.js when the visitor turns out to be signed in (the session loads after the page).
export const accountLink = () => (isStaff() ? html`<a class="site-link" href="/admin">${icon('layout-dashboard')}<span>Admin</span></a>`
  : isClient() ? html`<a class="site-link" href="/portal">${icon('user-round')}<span>My portal</span></a>`
    : html`<a class="site-link" href="/signin">${icon('log-in')}<span>Client portal</span></a>`);
export const drawerAccountLink = () => html`<a class="pill pill-outline" href="${isStaff() ? '/admin' : isClient() ? '/portal' : '/signin'}">${icon('user-round')}${isStaff() ? 'Admin' : isClient() ? 'My portal' : 'Client portal'}</a>`;

function header(path, site) {
  const announce = site.announcement?.enabled && site.announcement.text;
  return html`
    ${announce ? html`<div class="announce">${icon('megaphone')}<span>${site.announcement.text}</span>${safeUrl(site.announcement.link) ? html`<a href="${safeUrl(site.announcement.link)}">Learn more ${icon('arrow-right')}</a>` : ''}</div>` : ''}
    <header class="site-head ${announce ? 'with-announce' : ''}" data-head>
      <div class="site-wrap site-head-in">
        ${logo()}
        <nav class="site-nav" aria-label="Main">${NAV.map(([href, label]) => html`<a href="${href}" class="${isActive(href, path) ? 'on' : ''}">${label}</a>`)}</nav>
        <div class="site-actions">
          <button class="icon-btn site-icon" data-theme-toggle aria-label="Switch theme" title="Switch theme">${icon(themeIcon())}</button>
          <span data-account="head" style="display:contents">${accountLink()}</span>
          <a class="pill site-appt" href="/contact">Book Pamela</a>
          <button class="icon-btn site-icon site-burger" data-menu aria-label="Open menu" aria-expanded="false">${icon('menu')}</button>
        </div>
      </div>
    </header>
    <div class="site-drawer" data-drawer>
      <div class="drawer-top">${logo()}<button class="icon-btn site-icon" data-menu-close aria-label="Close menu">${icon('x')}</button></div>
      ${NAV.map(([href, label]) => html`<a href="${href}" class="${isActive(href, path) ? 'on' : ''}">${label}</a>`)}
      <a href="/videos">Videos</a>
      <a href="/insights">Insights</a>
      <a href="/newsletter">Newsletter</a>
      <div class="site-drawer-cta">
        <a class="pill" href="/contact">${icon('calendar-heart')}Book Pamela</a>
        <span data-account="drawer" style="display:contents">${drawerAccountLink()}</span>
        <a class="pill pill-outline" href="mailto:${site.email}">${icon('mail')}Email us</a>
      </div>
    </div>`;
}

function footer(c) {
  const { site, services } = c;
  return html`
    <footer class="site-foot" id="footer">
      <div class="site-wrap foot-grid">
        <div class="foot-brand">
          ${logo()}
          <p>${site.description}</p>
          <a href="mailto:${site.email}">${icon('mail')}${site.email}</a>
          ${site.phone ? html`<a href="${telHref(site.phone)}">${icon('phone')}${site.phone}</a>` : ''}
          <span>${icon('globe')}${site.serving}</span>
          <div class="socials">${socialLinks(site.socials)}</div>
        </div>
        <div><h6>Explore</h6><a href="/about">About Pamela</a><a href="/speaking">Speaking & programmes</a><a href="/events">Events</a><a href="/expressions">Expressions</a><a href="/videos">Video collection</a><a href="/media">Media & press</a><a href="/books">Books</a><a href="/insights">Insights</a><a href="/newsletter">Newsletter</a><a href="/testimonials">Testimonials</a></div>
        <div><h6>Work with us</h6>${services.slice(0, 5).map((s) => html`<a href="/speaking/${s.slug || s.id}">${s.name}</a>`)}<a href="/contact">Book Pamela</a><a href="/signin">Client portal</a></div>
        <div class="foot-news">
          <h6>Free eBook</h6>
          <p>${site.ebook.text}</p>
          ${subscribeForm('footer', 'compact')}
        </div>
      </div>
      <div class="site-wrap foot-base">
        <span>© ${new Date().getFullYear()} ${site.name}. All rights reserved. · ${site.person} | ${site.title}</span>
        <span class="foot-links"><button type="button" class="foot-chat" data-open-chat>${icon('message-circle')}Chat with us</button><a href="/privacy">Privacy</a><a href="/terms">Terms & Conditions</a><a href="/admin/signin">Team sign-in</a></span>
      </div>
      <div class="site-wrap foot-credit">
        <span>${icon('heart')}Empowering leaders worldwide</span>
        <span class="powered">Built and maintained by <a href="/keypole">${site.poweredBy?.name || 'Keypole Technologies'}</a></span>
      </div>
    </footer>
    <button class="to-top" data-top aria-label="Back to top">${icon('arrow-up')}</button>`;
}

/** Newsletter sign-up (with the free eBook). `source` is recorded for the admin. */
export const subscribeForm = (source, variant = '') => html`
  <form class="sub-form ${variant}" data-subscribe="${source}" novalidate>
    <div class="sub-row">
      ${variant === 'compact' ? '' : html`<input class="input" name="name" placeholder="Your first name" autocomplete="given-name" maxlength="80">`}
      <input class="input" name="email" type="email" placeholder="Your email address" autocomplete="email" required maxlength="120">
      <input class="hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
      <button class="pill ${variant === 'compact' ? 'pill-sm' : ''}" type="submit">${icon('gift')}Subscribe</button>
    </div>
    <label class="sub-terms"><input type="checkbox" name="terms" required><span>${termsLabel}</span></label>
    <p class="sub-note">${icon('lock')}We respect your privacy. Unsubscribe at any time.</p>
    <div class="sub-done" data-done hidden></div>
  </form>`;

/** A page banner for inner pages, in the style of the home hero. */
export const pageHero = ({ eyebrow, title, text, crumbs = [], aside = '', person = true }) => html`
  <section class="page-hero">
    <div class="hero-blob" aria-hidden="true"></div>
    <div class="site-wrap page-hero-in">
      <div>
        <nav class="crumbs load-up" aria-label="Breadcrumb"><a href="/">Home</a>${crumbs.map(([href, label]) => html`<span>${icon('chevron-right')}</span>${href ? html`<a href="${href}">${label}</a>` : html`<b>${label}</b>`}`)}</nav>
        ${eyebrow ? html`<span class="eyebrow load-up" style="--d-delay:.05s">${eyebrow}</span>` : ''}
        <h1 class="load-up" style="--d-delay:.1s">${title}</h1>
        ${text ? html`<p class="load-up" style="--d-delay:.16s">${text}</p>` : ''}
      </div>
      ${aside ? html`<div class="page-hero-aside load-scale" style="--d-delay:.2s">${aside}</div>`
        : person ? html`<div class="page-hero-person load-scale" style="--d-delay:.1s"><img src="/assets/img/pamela-speaking.webp" alt="Pamela Robinson speaking" width="600" height="615"></div>` : ''}
    </div>
  </section>`;

/**
 * Renders a full public page. `body(c)` receives the content and returns the <main> markup.
 * Returns { c, root, on, cleanup, observe, reduced } so pages can add behaviour.
 */
export async function sitePage(el, path, body) {
  const c = await content();
  mount(el, html`<div class="site">${header(path, c.site)}<main id="main">${body(c)}</main>${footer(c)}</div>`);
  const root = $('.site', el);
  const subs = [];
  const on = (target, type, fn, opts) => { target.addEventListener(type, fn, opts); subs.push(() => target.removeEventListener(type, fn, opts)); };
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const head = $('[data-head]', root); const top = $('[data-top]', root);
  const onScroll = () => { const y = window.scrollY; head.classList.toggle('scrolled', y > 12); top.classList.toggle('show', y > 500); };
  on(window, 'scroll', onScroll, { passive: true });
  onScroll();

  const drawer = $('[data-drawer]', root); const burger = $('[data-menu]', root);
  const setDrawer = (open) => { drawer.classList.toggle('open', open); document.body.classList.toggle('site-lock', open); burger.setAttribute('aria-expanded', String(open)); };
  on(window, 'resize', () => { if (innerWidth > 1080) setDrawer(false); });
  on(root, 'click', (e) => {
    if (e.target.closest('[data-menu]')) setDrawer(true);
    else if (e.target.closest('[data-menu-close]') || e.target.closest('.site-drawer a')) setDrawer(false);
    if (e.target.closest('[data-top]')) window.scrollTo({ top: 0, behavior: 'smooth' });
    const zoom = e.target.closest('[data-zoom]');
    if (zoom) { e.preventDefault(); lightbox($$('[data-zoom]', root), $$('[data-zoom]', root).indexOf(zoom)); }
  });
  on(root, 'submit', (e) => { const f = e.target.closest('[data-subscribe]'); if (f) { e.preventDefault(); subscribe(f, c.site); } });

  const observe = () => {
    const reveal = new IntersectionObserver((entries) => entries.forEach((en) => en.target.classList.toggle('in', en.isIntersecting)), { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    $$('.reveal, .reveal-left, .reveal-right, .reveal-scale', root).forEach((n) => reveal.observe(n));
    const counted = new IntersectionObserver((entries) => entries.forEach((en) => { if (en.isIntersecting) countUp(en.target, reduced); }), { threshold: 0.6 });
    $$('[data-count]', root).forEach((n) => counted.observe(n));
    subs.push(() => { reveal.disconnect(); counted.disconnect(); });
  };
  observe();
  smoothDetails(root, on);
  // The assistant loads after the page is on screen so it never delays the first paint.
  setTimeout(() => import('./chatbot.js').then((m) => m.mountBot(c)).catch((e) => console.warn('assistant', e)), 400);

  return { c, root, on, reduced, observe, cleanup: () => { subs.forEach((off) => off()); document.body.classList.remove('site-lock'); } };
}

async function subscribe(form, site) {
  const email = form.email.value.trim();
  const done = $('[data-done]', form);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { form.email.focus(); form.email.classList.add('bad'); return; }
  form.email.classList.remove('bad');
  if (form.website.value) return; // honeypot
  if (!form.terms.checked) {
    done.hidden = false;
    mount(done, html`<div class="sub-err">${icon('circle-x')}<span>Please agree to the Terms & Conditions to subscribe.</span></div>`);
    form.terms.focus();
    return;
  }
  await busy($('button[type=submit]', form), async () => {
    try {
      if (!available) throw new Error('Subscriptions open once the website is connected.');
      const r = await api.post('/subscribe', { email, name: form.name?.value || '', source: form.dataset.subscribe, terms: true });
      const file = safeUrl(r.ebook || site.ebook.file);
      done.hidden = false;
      mount(done, html`<div class="sub-ok">${icon('circle-check')}<div><b>${r.already ? 'You are already on the list. Welcome back!' : 'Thank you for subscribing!'}</b>
        ${file ? html`<a class="sub-download" href="${file}" target="_blank" rel="noopener" data-download><span class="sd-ic">${icon('download')}</span><span><b>Download your free eBook</b><small>"${site.ebook.title}" · PDF</small></span>${icon('arrow-right', 'sd-go')}</a>` : html`<span>Your free eBook is on its way to your inbox.</span>`}</div></div>`);
      $('.sub-row', form).hidden = true;
      $('.sub-terms', form).hidden = true;
      $('[data-download]', done)?.addEventListener('click', () => fetch('/api/track', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ event: 'download' }), keepalive: true }).catch(() => {}));
    } catch (err) {
      done.hidden = false;
      mount(done, html`<div class="sub-err">${icon('circle-x')}<span>${err.message}</span></div>`);
    }
  });
}

/** Full-screen photo viewer with keyboard and swipe navigation. `items` are [data-zoom] elements. */
export function lightbox(items, start = 0) {
  const list = items.map((n) => ({ src: n.dataset.zoom, title: n.dataset.title || '', caption: n.dataset.caption || '' }));
  let i = start;
  const box = document.createElement('div');
  box.className = 'lightbox';
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-modal', 'true');
  const draw = () => mount(box, html`
    <button class="lb-btn lb-x" data-lb="close" aria-label="Close">${icon('x')}</button>
    ${list.length > 1 ? html`<button class="lb-btn lb-prev" data-lb="prev" aria-label="Previous">${icon('chevron-left')}</button><button class="lb-btn lb-next" data-lb="next" aria-label="Next">${icon('chevron-right')}</button>` : ''}
    <figure><img src="${list[i].src}" alt="${list[i].title}"><figcaption><b>${list[i].title}</b>${list[i].caption ? html`<span>${list[i].caption}</span>` : ''}<small>${i + 1} / ${list.length}</small></figcaption></figure>`);
  const go = (d) => { i = (i + d + list.length) % list.length; draw(); };
  const close = () => { document.removeEventListener('keydown', key); box.classList.add('closing'); setTimeout(() => box.remove(), 200); document.body.classList.remove('site-lock'); };
  const key = (e) => { if (e.key === 'Escape') close(); if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1); };
  box.addEventListener('click', (e) => { const b = e.target.closest('[data-lb]'); if (b) ({ close, prev: () => go(-1), next: () => go(1) })[b.dataset.lb](); else if (e.target === box) close(); });
  let x0 = null;
  box.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
  box.addEventListener('touchend', (e) => { if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1); x0 = null; });
  document.addEventListener('keydown', key);
  draw();
  document.body.append(box);
  document.body.classList.add('site-lock');
}

export function countUp(node, reduced) {
  const target = Number(node.dataset.count); const suffix = node.dataset.suffix || '';
  const fmt = (n) => `${n.toLocaleString('en-US')}${suffix}`;
  if (reduced || !Number.isFinite(target)) { node.textContent = fmt(target || 0); return; }
  const start = performance.now(); const dur = 1400;
  const step = (t) => {
    const p = Math.min(1, (t - start) / dur);
    node.textContent = fmt(Math.round(target * (1 - (1 - p) ** 3)));
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

/** Closing call-to-action band. */
export const ctaBand = (title = 'Ready to transform your next event?', text = 'Book Pamela for a keynote, workshop or corporate training, virtual or in person. She replies within 24 hours.') => html`
  <section class="site-wrap cta-wrap">
    <div class="cta-band has-person reveal-scale">
      <img class="cta-person" src="/assets/img/pamela-welcome.webp" alt="Pamela Robinson with her arms raised in welcome" width="640" height="708" loading="lazy">
      <div class="cta-copy"><h2>${title}</h2><p>${text}</p></div>
      <a class="pill pill-gold pill-shine" href="/contact">${icon('calendar-heart')}Book Pamela</a>
    </div>
  </section>`;

/** Compact card with a round icon seated on the top edge. The whole card is a link. */
export const infoCard = ({ href, iconName, photo = '', title, line, i = 0, more = 'View more' }) => html`
  <a class="info-card reveal" style="--d-delay:${(i % 4) * 0.06}s" href="${href}">
    <span class="ic-holder ${photo ? 'has-photo' : ''}">${photo ? html`<img src="${photo}" alt="${title}" loading="lazy">` : icon(iconName || 'star')}</span>
    <h3>${title}</h3>
    <p>${line}</p>
    <span class="ic-more">${more}${icon('arrow-right')}</span>
  </a>`;

/** Testimonials as an endless, pausable marquee. */
export const testimonialTrack = (items) => html`
  <div class="tm-marquee reveal" aria-label="Testimonials">
    <div class="tm-track" style="--n:${items.length}">
      ${[...items, ...items].map((t, i) => html`
        <figure class="tm-card" ${i >= items.length ? raw('aria-hidden="true"') : ''}>
          <span class="tm-quote">${icon('quote')}</span>
          <blockquote>${t.quote}</blockquote>
          <figcaption>
            <span class="avatar">${t.photo ? html`<img src="${t.photo}" alt="" loading="lazy">` : String(t.name || '?').split(/\s+/).slice(0, 2).map((w) => w[0]).join('')}</span>
            <span><b>${t.name}</b><small>${[t.role, t.company].filter(Boolean).join(' · ')}</small></span>
          </figcaption>
        </figure>`)}
    </div>
  </div>`;

/** Press feature card (outlet, country, kind). */
export const pressCard = (p, i = 0) => {
  const url = safeUrl(p.url);
  const tag = raw(url ? 'a' : 'article');
  return html`
  <${tag} class="press-card reveal" style="--d-delay:${(i % 3) * 0.07}s" ${url ? html`href="${url}" target="_blank" rel="noopener"` : ''}>
    <div class="press-top"><span class="press-ic">${icon(p.icon || 'tv')}</span><span class="tag">${p.kind}</span></div>
    <h3>${p.outlet}</h3>
    <span class="press-country">${icon('map-pin')}${p.country}</span>
    <p>${p.text}</p>
    ${url ? html`<span class="ic-more">Watch or listen${icon('external-link')}</span>` : ''}
  </${tag}>`;
};

const KIND = { client: 'Client', sponsor: 'Sponsor', partner: 'Partner', affiliation: 'Affiliation' };
const monogram = (name) => String(name || '?').replace(/^(the|of)\s+/i, '').split(/\s+/).filter((w) => /^[A-Z0-9]/.test(w)).slice(0, 3).map((w) => w[0]).join('') || name[0];

/** Logo strip (clients, sponsors, affiliations) as a slow marquee. Text tiles when no logo is uploaded. */
export const partnerStrip = (partners, { kinds = null, title = 'Trusted by organisations across four continents', eyebrow = 'Clients & partners' } = {}) => {
  const list = partners.filter((p) => !kinds || kinds.includes(p.kind));
  if (!list.length) return '';
  const tile = (p) => {
    const url = safeUrl(p.url);
    const tag = raw(url ? 'a' : 'div');
    return html`<${tag} class="partner" ${url ? html`href="${url}" target="_blank" rel="noopener"` : ''} title="${p.name}">
      ${p.logo ? html`<img src="${p.logo}" alt="${p.name} logo" loading="lazy">` : html`<span class="partner-mono">${monogram(p.name)}</span>`}
      <span class="partner-text"><b>${p.name}</b><small>${KIND[p.kind] || ''}${p.note ? ` · ${p.note}` : ''}</small></span></${tag}>`;
  };
  return html`
    <div class="partners reveal">
      <div class="site-wrap partners-head"><span class="eyebrow">${eyebrow}</span><h3>${title}</h3></div>
      <div class="partners-marquee"><div class="partners-track" style="--n:${list.length}">${list.map(tile)}${list.map(tile)}</div></div>
    </div>`;
};

/** Signature programme cards. */
export const programCards = (programs) => html`<div class="prog-grid">${programs.map((p, i) => html`
  <a class="prog-card reveal" style="--d-delay:${(i % 3) * 0.07}s" href="/contact?type=training&program=${encodeURIComponent(p.slug || p.id)}">
    <span class="prog-num">${String(i + 1).padStart(2, '0')}</span>
    <span class="prog-ic">${icon(p.icon || 'sparkles')}</span>
    <h3>${p.name}</h3><p>${p.summary}</p>
    <span class="svc-more">Enquire${icon('arrow-right')}</span>
  </a>`)}</div>`;

/** Horizontal, swipeable photo slider (used for Expressions). Photos open in the lightbox. */
export const photoSlider = (photos) => html`
  <div class="slider reveal" data-slider>
    <div class="slider-track" data-track>${photos.map((g, i) => html`
      <button class="slide" data-zoom="${g.image}" data-title="${g.title}" data-caption="${g.caption || ''}" aria-label="Open photo ${i + 1}">
        <img src="${g.image}" alt="${g.title}" loading="lazy"><span class="mosaic-zoom">${icon('zoom-in')}</span>
      </button>`)}</div>
    <div class="slider-nav"><button class="lb-btn" data-slide="-1" aria-label="Previous">${icon('chevron-left')}</button><button class="lb-btn" data-slide="1" aria-label="Next">${icon('chevron-right')}</button></div>
  </div>`;

/** Wires every [data-slider] on the page (buttons + gentle autoplay). Returns a cleanup. */
export function bindSliders(root, reduced) {
  const timers = [];
  root.querySelectorAll('[data-slider]').forEach((s) => {
    const track = s.querySelector('[data-track]');
    const step = (d) => {
      const w = track.querySelector('.slide')?.offsetWidth || 300;
      const atEnd = track.scrollLeft + track.clientWidth >= track.scrollWidth - 8;
      track.scrollTo({ left: d > 0 && atEnd ? 0 : track.scrollLeft + d * (w + 16), behavior: 'smooth' });
    };
    s.addEventListener('click', (e) => { const b = e.target.closest('[data-slide]'); if (b) step(Number(b.dataset.slide)); });
    if (!reduced) {
      let paused = false;
      s.addEventListener('pointerenter', () => { paused = true; }); s.addEventListener('pointerleave', () => { paused = false; });
      timers.push(setInterval(() => { if (!paused && !document.hidden) step(1); }, 4200));
    }
  });
  return () => timers.forEach(clearInterval);
}

/** FAQs in two columns on wide screens. */
export const faqList = (faqs) => {
  const half = Math.ceil(faqs.length / 2);
  const item = (f) => html`<details class="faq-item"><summary><span>${f.q}</span><i class="faq-sign" aria-hidden="true"></i></summary><div class="faq-body"><p>${f.a}</p></div></details>`;
  return html`<div class="faq faq-2"><div class="faq-col">${faqs.slice(0, half).map(item)}</div><div class="faq-col">${faqs.slice(half).map(item)}</div></div>`;
};

/** Smooth, unhurried open/close for <details> accordions (height + fade), one open per list. */
export function smoothDetails(root, on) {
  const DUR = 460;
  const ease = 'cubic-bezier(.33, 1, .68, 1)';
  const animate = (d, opening) => {
    const summary = d.querySelector('summary');
    d._anim?.cancel();
    const start = `${d.offsetHeight}px`;
    if (opening) d.open = true;
    const end = opening ? `${d.scrollHeight}px` : `${summary.offsetHeight + (d.offsetHeight - d.clientHeight)}px`;
    d.classList.toggle('opening', opening);
    d._closing = !opening;
    d.style.overflow = 'hidden';
    const a = d.animate({ height: [start, end] }, { duration: DUR, easing: ease });
    d._anim = a;
    a.onfinish = () => { d._anim = null; d._closing = false; d.style.overflow = ''; d.classList.remove('opening'); if (!opening) d.open = false; };
    a.oncancel = () => { d._anim = null; };
  };
  on(root, 'click', (e) => {
    const summary = e.target.closest('.faq summary');
    if (!summary) return;
    e.preventDefault();
    const d = summary.parentElement;
    const opening = !d.open || Boolean(d._closing);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { d.open = opening; return; }
    if (opening) root.querySelectorAll('.faq details[open]').forEach((o) => { if (o !== d && o.closest('.faq') === d.closest('.faq')) animate(o, false); });
    animate(d, opening);
  });
}
