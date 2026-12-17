// Home page: Topview's landing design (portrait hero, quick cards, ticker, service capsule, signature
// slider, booking animation, stats band, CTA) filled with Pamela Robinson's own content.
import { html, mount, $, $$ } from '../core/dom.js';
import { icon } from '../components/ui.js';
import { sitePage, ctaBand, faqList, testimonialTrack, pressCard, subscribeForm, partnerStrip, photoSlider, bindSliders } from './layout.js';
import { eventDate, safeUrl } from '../services/content.js';
import { fmtDate } from '../core/format.js';

export default async function home({ el, path }) {
  let SIGNATURE = [];
  const page = await sitePage(el, path, (c) => {
    const { site, services, events, books, testimonials, press, gallery, faqs, posts } = c;
    const chips = services.filter((s) => s.featured !== false).slice(0, 6);
    const event = events.find((e) => e.featured) || events[0];
    const ed = eventDate(event?.date);
    const book = books[0];
    const ticker = [...services.map((s) => s.name), ...services.flatMap((s) => (s.topics || []).slice(0, 2))];
    SIGNATURE = [
      event && { icon: 'crown', title: event.title, text: event.summary, href: `/events/${event.slug || event.id}`, cta: ed && !ed.past ? `Join us · ${ed.mon} ${Number(ed.day)}` : 'Learn more' },
      events[1] && { icon: 'messages-square', title: events[1].title, text: events[1].summary, href: `/events/${events[1].slug || events[1].id}`, cta: 'Discover Expressions' },
      book && { icon: 'feather', title: book.title, text: book.summary, href: '/books', cta: 'Get your copy' },
      { icon: 'gift', title: `Free eBook: ${site.ebook.title}`, text: site.ebook.text, href: '#newsletter', cta: 'Get it free' },
    ].filter(Boolean);
    const about = site.about;
    const badge = (site.media.highlights || [])[1];
    return html`
      <section class="site-hero">
        <div class="hero-blob" aria-hidden="true"></div>
        <div class="site-wrap hero-grid">
          <div class="hero-copy">
            <span class="eyebrow load-up" style="--d-delay:.05s">${site.hero.eyebrow}</span>
            <h1 class="load-up" style="--d-delay:.12s">${site.hero.title}<br><span>${site.hero.highlight}</span></h1>
            <p class="load-up" style="--d-delay:.2s">${site.hero.text}</p>
            <div class="hero-cta load-up" style="--d-delay:.28s">
              <a class="pill pill-shine" href="/contact">${icon('calendar-heart')}Book Pamela</a>
              <a class="pill pill-outline" href="/speaking">${icon('mic')}Speaking topics</a>
            </div>
            <div class="hero-proof load-up" style="--d-delay:.36s">
              ${(site.stats || []).slice(0, 3).map((s) => html`<div><b data-count="${s.value}" data-suffix="${s.suffix || ''}">0</b><span>${s.label}</span></div>`)}
            </div>
          </div>
          <div class="hero-art load-scale" style="--d-delay:.1s">
            <svg class="hero-shape" viewBox="0 0 500 500" aria-hidden="true">
              <circle class="hs-ring" cx="408" cy="112" r="62"/>
              <path class="hs-blob" d="M47 372C14 296 70 246 118 206c44-37 40-118 112-150 78-35 160 6 186 78 18 50 2 84 34 134 36 56 40 128 8 232H58C40 462 62 408 47 372Z"/>
              <circle class="hs-gold" cx="72" cy="178" r="34"/>
              <g class="hs-dots"><circle cx="30" cy="262" r="5"/><circle cx="48" cy="246" r="5"/><circle cx="68" cy="234" r="5"/></g>
              <path class="hs-rays" d="M436 52l8-34M462 66l24-24M474 92l26-6"/>
            </svg>
            <img class="hero-portrait" src="${safeUrl(site.hero.portrait) || '/assets/img/pamela-hero.webp'}" alt="${site.person}, ${site.title}" width="1000" height="1048" fetchpriority="high">
            <div class="hero-card hc-name"><span>${icon('mic')}</span><div><b>${site.person}</b><small>${site.title}</small></div></div>
            ${badge ? html`<div class="hero-card hc-stat"><span>${icon(badge.icon || 'star')}</span><div><b>${badge.value}${badge.suffix || ''}</b><small>${badge.label}</small></div></div>` : ''}
          </div>
        </div>
      </section>

      <section class="quick">
        <div class="site-wrap quick-grid">
          <article class="q-card q-solid reveal-left">
            <div class="q-top"><div><span class="q-kicker">Work with Pamela</span><h3>Book Pamela</h3></div><span class="q-icon">${icon('calendar-heart')}</span></div>
            <dl><dt>Formats</dt><dd>Keynotes · Workshops · Training</dd><dt>Delivery</dt><dd>Virtual or in person</dd><dt>Working days</dt><dd>${site.workingDays}</dd></dl>
            <ul class="q-list"><li>${icon('clock')}${site.responseTime}</li><li>${icon('globe')}${site.serving}</li></ul>
            <a class="pill pill-light pill-sm" href="/contact">${icon('send')}Send a request</a>
          </article>
          <article class="q-card reveal-right" style="--d-delay:.08s">
            <div class="q-top"><div><span class="q-kicker">${services.length} offerings</span><h3>Speaking & Training</h3></div><span class="q-icon">${icon('mic')}</span></div>
            <p>Keynotes, corporate training and workshops tailored to your theme, your audience and your outcome.</p>
            <div class="q-tags">${services.slice(0, 5).map((x) => html`<span>${x.name}</span>`)}</div>
            <a class="pill pill-sm" href="/speaking">${icon('layout-grid')}Explore</a>
          </article>
          ${event ? html`<article class="q-card reveal-left" style="--d-delay:.16s">
            <div class="q-top"><div><span class="q-kicker">Signature event</span><h3>${event.title}</h3></div><span class="q-icon">${icon('crown')}</span></div>
            <ul class="q-list">${ed ? html`<li>${icon('calendar-days')}${ed.long}</li>` : ''}${event.time ? html`<li>${icon('clock')}${event.time}</li>` : ''}<li>${icon('map-pin')}${event.venue}, ${event.city}</li></ul>
            <a class="pill pill-sm" href="/events/${event.slug || event.id}">${icon('ticket')}${ed && !ed.past && event.registerUrl ? 'Register' : 'Details'}</a>
          </article>` : ''}
          ${book ? html`<article class="q-card q-book reveal-right" style="--d-delay:.24s">
            <div class="q-top"><div><span class="q-kicker">New release</span><h3>${book.title}</h3></div><span class="q-icon">${icon('book-open')}</span></div>
            <p>${book.subtitle}. ${(book.features || []).map((f) => `${f.value} ${f.label}`).join(' · ')}.</p>
            <span class="q-cover-clip"><img class="q-cover" src="${book.cover}" alt="${book.title} book cover" loading="lazy"></span>
            <a class="pill pill-sm" href="/books">${icon('shopping-bag')}Get your copy</a>
          </article>` : ''}
        </div>
      </section>

      <div class="ticker" aria-hidden="true"><div class="ticker-track">${[...ticker, ...ticker].map((t) => html`<span>${icon('sparkles')}${t}</span>`)}</div></div>

      <section class="site-sec" id="about">
        <div class="site-wrap about-grid">
          <div class="about-photos reveal-left">
            <img class="ap-main" src="${about.photo}" alt="${site.person}" loading="lazy">
            ${about.photo2 ? html`<img class="ap-second" src="${about.photo2}" alt="${site.person} delivering a keynote" loading="lazy">` : ''}
            <span class="ap-badge"><b data-count="15" data-suffix="+">0</b><small>years in hospitality leadership</small></span>
          </div>
          <div class="reveal-right">
            <span class="eyebrow">About Pamela</span>
            <h2 class="sec-title">${about.title}</h2>
            <p class="sec-text">${about.intro}</p>
            <ul class="check-grid">${(about.bullets || []).map((b) => html`<li>${icon('circle-check')}${b}</li>`)}</ul>
            <div class="row row-wrap" style="margin-top:26px"><a class="pill" href="/about">${icon('user-round')}Her story</a><a class="pill pill-outline" href="/contact">Book Pamela</a></div>
          </div>
        </div>
      </section>

      <section class="stats-band media-band">
        <div class="site-wrap">
          <div class="media-copy reveal"><span class="eyebrow eyebrow-gold">${icon('zap')}${site.media.title}</span><p>${site.media.text}</p><small>${site.media.sub}</small></div>
          <div class="stats-row">
            ${(site.media.highlights || []).slice(0, 4).map((h, i) => html`
              <div class="stat-cell reveal" style="--d-delay:${i * 0.08}s"><span class="stat-ic">${icon(h.icon || 'star')}</span><b data-count="${h.value}" data-suffix="${h.suffix || ''}">0</b><span>${h.label}</span></div>`)}
          </div>
        </div>
      </section>

      <section class="site-sec tint" id="services">
        <div class="site-wrap">
          <div class="sec-head reveal"><span class="eyebrow">What Pamela offers</span><h2>Speaking, Training & Support</h2></div>
          <div class="svc">
            <div class="svc-art reveal-left">
              <div class="svc-capsule"><span class="svc-glyph" data-svc-glyph></span></div>
              ${chips.map((x, i) => html`<button class="svc-chip c${i}" data-svc="${i}">${icon(x.icon || 'star')}<span>${x.name.replace(' & Marketing Support', ' & Marketing')}</span></button>`)}
            </div>
            <div class="svc-copy reveal-right"><div data-svc-copy></div></div>
          </div>
          <div class="see-all reveal"><a class="pill pill-outline" href="/speaking">${icon('layout-grid')}All services</a></div>
        </div>
      </section>

      <section class="site-sec" id="partners-strip" style="padding:clamp(40px,6vw,64px) 0">${partnerStrip(c.partners)}</section>

      <section class="site-sec" id="signature">
        <div class="site-wrap">
          <div class="sec-head reveal"><span class="eyebrow">Signature experiences</span><h2>Where Transformation Happens</h2></div>
          <div class="spec reveal-scale">
            <div class="spec-slides">${SIGNATURE.map((x, i) => html`
              <div class="spec-slide ${i === 0 ? 'on' : ''}" data-spec="${i}">
                <span class="spec-icon">${icon(x.icon)}</span>
                <div><h3>${x.title}</h3><p>${x.text}</p><a class="pill pill-light pill-sm" href="${x.href}">${x.cta}</a></div>
              </div>`)}</div>
            <div class="spec-art" aria-hidden="true"><span>${icon('crown')}</span></div>
            <div class="spec-dots">${SIGNATURE.map((x, i) => html`<button class="${i === 0 ? 'on' : ''}" data-spec-dot="${i}" aria-label="${x.title}"></button>`)}</div>
          </div>
        </div>
      </section>

      <section class="site-sec tint" id="booking">
        <div class="site-wrap sched">
          <div class="reveal-left">
            <span class="eyebrow">Book Pamela</span>
            <h2>Secure Her Date<br>in Minutes</h2>
            <p class="sec-text">Tell us about your event, your audience and the outcome you want. Pamela reviews every request personally and replies within 24 hours.</p>
            <ul class="sched-list">
              <li><span>1 · Share your event</span><b>Date, audience, format</b></li>
              <li><span>2 · Pamela replies</span><b>Within 24 hours</b></li>
              <li><span>3 · Tailored design</span><b>Built around your theme</b></li>
              <li><span>4 · Delivery</span><b>Virtual or in person</b></li>
            </ul>
            <a class="pill" href="/contact">${icon('calendar-heart')}Request a date</a>
          </div>
          <div class="bk-art reveal-right" aria-hidden="true">
            <div class="bk" data-booking>
              <div class="bk-rings"><i></i><i></i></div>
              <div class="bk-card">
                <div class="bk-head"><div><b data-bk-month></b><span>Pamela Robinson · Keynote</span></div><span class="bk-status" data-bk-status>Checking her calendar</span></div>
                <div class="bk-week"><span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span><span>Sun</span></div>
                <div class="bk-grid" data-bk-grid></div>
                <div class="bk-slots" data-bk-slots><span>Keynote</span><span>Workshop</span><span>Training</span><span>Virtual</span></div>
                <div class="bk-done" data-bk-done>
                  <svg viewBox="0 0 52 52"><circle cx="26" cy="26" r="24"/><path d="M15 27l7 7 15-16"/></svg>
                  <b>Request received</b><span data-bk-when></span><small>Pamela replies within 24 hours</small>
                  <div class="bk-confetti">${Array.from({ length: 14 }, (_, k) => html`<i style="--k:${k}"></i>`)}</div>
                </div>
              </div>
              <div class="bk-cursor" data-bk-cursor><svg viewBox="0 0 24 24"><path d="M4 3l7 17 2.5-7L21 10.5z"/></svg></div>
            </div>
          </div>
        </div>
      </section>

      <section class="site-sec" id="press">
        <div class="site-wrap">
          <div class="sec-head reveal"><span class="eyebrow">Media & press</span><h2>As Featured On</h2><p class="sec-text">Television, radio and podcasts in the United States, South Africa and St. Lucia.</p></div>
          <div class="press-grid">${press.slice(0, 6).map((p, i) => pressCard(p, i))}</div>
          <div class="see-all reveal"><a class="pill pill-outline" href="/media">${icon('tv')}Media & press</a></div>
        </div>
      </section>

      <section class="site-sec tint" id="moments">
        <div class="site-wrap">
          <div class="sec-head reveal"><span class="eyebrow">Gallery</span><h2>Moments of Impact & Inspiration</h2><p class="sec-text">From intimate workshops to grand conference stages, Pamela delivers experiences that inspire action and drive meaningful change.</p></div>
          <div class="mosaic">${gallery.filter((g) => g.album !== 'expressions').slice(0, 6).map((g, i) => html`
            <button class="mosaic-item m${i} reveal-scale" style="--d-delay:${(i % 3) * 0.07}s" data-zoom="${g.image}" data-title="${g.title}" data-caption="${g.caption || ''}">
              <img src="${g.image}" alt="${g.title}" loading="lazy"><span class="mosaic-cap"><b>${g.title}</b>${g.caption ? html`<small>${g.caption}</small>` : ''}</span><span class="mosaic-zoom">${icon('zoom-in')}</span>
            </button>`)}</div>
          <div class="see-all reveal"><a class="pill pill-outline" href="/media#gallery">${icon('images')}Full gallery</a></div>
        </div>
      </section>

      ${(() => {
        const ex = site.expressions; const photos = gallery.filter((g) => g.album === 'expressions');
        return photos.length ? html`<section class="site-sec" id="expressions">
          <div class="site-wrap">
            <div class="sec-head reveal"><span class="eyebrow">${ex.eyebrow}</span><h2>${ex.title}</h2><p class="sec-text">${ex.subtitle} Real conversations and genuine connection, over brunches and luncheons.</p></div>
            ${photoSlider(photos)}
            <div class="see-all reveal"><a class="pill" href="/expressions">${icon('heart-handshake')}Discover Expressions</a><a class="pill pill-outline" href="/contact?type=other&topic=sponsorship">Become a sponsor</a></div>
          </div>
        </section>` : '';
      })()}

      ${book ? html`<section class="site-sec tint" id="book">
        <div class="site-wrap book-show">
          <div class="book-art reveal-left"><span class="book-glow"></span><img src="${book.cover}" alt="${book.title} by ${book.author}" loading="lazy">
            <span class="book-badge">${icon('feather')}<span><b>Faith · Purpose</b><small>Dream builder</small></span></span></div>
          <div class="reveal-right">
            <span class="eyebrow">New release</span>
            <h2 class="sec-title">${book.title}</h2>
            <p class="book-sub">${book.subtitle}</p>
            <p class="book-by">${icon('feather')}By <b>${book.author}</b></p>
            <p class="sec-text">${book.summary}</p>
            <div class="book-feats">${(book.features || []).map((f) => html`<div>${icon(f.icon || 'star')}<b>${f.value}</b><span>${f.label}</span></div>`)}</div>
            <div class="row row-wrap" style="margin-top:22px">${safeUrl(book.buyUrl) ? html`<a class="pill pill-gold pill-shine" href="${safeUrl(book.buyUrl)}" target="_blank" rel="noopener">${icon('shopping-bag')}Get your copy</a>` : ''}<a class="pill pill-outline" href="/books">More about the book</a></div>
            <div class="q-tags" style="margin-top:16px">${(book.badges || []).map((b) => html`<span>${b}</span>`)}</div>
          </div>
        </div>
      </section>` : ''}

      <section class="site-sec" id="testimonials">
        <div class="site-wrap">
          <div class="sec-head reveal"><span class="eyebrow">What audiences say</span><h2>Client Testimonials</h2></div>
        </div>
        ${testimonialTrack(testimonials)}
      </section>

      ${posts.length ? html`
        <section class="site-sec" id="insights">
          <div class="site-wrap">
            <div class="sec-head reveal"><span class="eyebrow">Insights</span><h2>From Pamela's Desk</h2></div>
            <div class="news-grid">${posts.slice(0, 3).map((n, i) => html`
              <a class="news-card reveal" style="--d-delay:${i * 0.08}s" href="/insights/${n.id}">
                <div class="news-cover">${n.cover ? html`<img src="${n.cover}" alt="" loading="lazy">` : icon('feather')}</div>
                <div class="news-body"><span class="news-meta">${fmtDate(n.publishedAt)}${n.category ? ` · ${n.category}` : ''}</span><h3>${n.title}</h3><p>${n.summary || ''}</p></div>
              </a>`)}</div>
            <div class="see-all reveal"><a class="pill pill-outline" href="/insights">All insights</a></div>
          </div>
        </section>` : ''}

      <section class="site-sec ${posts.length ? 'tint' : ''}" id="newsletter">
        <div class="site-wrap news-block reveal-scale">
          <div class="nb-art"><img src="${site.ebook.cover}" alt="${site.ebook.title} eBook cover" loading="lazy"><span class="nb-gift">${icon('gift')}Free</span></div>
          <div class="nb-copy">
            <span class="eyebrow eyebrow-gold">${site.newsletter.title}</span>
            <h2>Join the community and get <span>"${site.ebook.title}"</span> free</h2>
            <p>${site.newsletter.subtitle} ${site.ebook.text}</p>
            <ul class="nb-list">${(site.newsletter.benefits || []).map((b) => html`<li>${icon('check')}${b}</li>`)}</ul>
            ${subscribeForm('home')}
          </div>
        </div>
      </section>

      <section class="site-sec tint" id="faq">
        <div class="site-wrap">
          <div class="sec-head reveal"><span class="eyebrow">Questions</span><h2>Booking FAQs</h2></div>
          ${faqList(faqs)}
          <p class="center sec-text" style="margin:22px auto 0">Still have a question? <a href="/contact">Send Pamela a message</a> or email <a href="mailto:${site.email}">${site.email}</a>.</p>
        </div>
      </section>

      ${ctaBand()}`;
  });

  const { c, root, on, reduced } = page;
  const chips = c.services.filter((s) => s.featured !== false).slice(0, 6);
  const swap = (node) => { node.classList.remove('swap'); void node.offsetWidth; node.classList.add('swap'); };
  const timers = [];

  // Services: chips cycle every 5 seconds, or on click.
  let svc = 0; let svcTimer = 0;
  const showService = (i) => {
    svc = i;
    const x = chips[i];
    $$('[data-svc]', root).forEach((b) => b.classList.toggle('on', Number(b.dataset.svc) === i));
    const glyph = $('[data-svc-glyph]', root); swap(glyph); mount(glyph, icon(x.icon || 'star'));
    const copy = $('[data-svc-copy]', root); swap(copy);
    mount(copy, html`<h3>${x.name}</h3><p>${x.summary}</p><div class="q-tags" style="margin-bottom:20px">${(x.topics || []).slice(0, 4).map((t) => html`<span>${t}</span>`)}</div><div class="row row-wrap"><a class="pill pill-sm" href="/speaking/${x.slug || x.id}">Learn more</a><a class="pill pill-sm pill-outline" href="/contact?type=${encodeURIComponent(x.slug || x.id)}">Book this</a></div>`);
  };
  const cycleServices = () => { clearInterval(svcTimer); if (!reduced) svcTimer = setInterval(() => showService((svc + 1) % chips.length), 5000); };
  if (chips.length) { showService(0); cycleServices(); }
  timers.push(() => clearInterval(svcTimer));

  let spec = 0; let specTimer = 0;
  const showSpec = (i) => {
    spec = i;
    $$('[data-spec]', root).forEach((n) => n.classList.toggle('on', Number(n.dataset.spec) === i));
    $$('[data-spec-dot]', root).forEach((d) => d.classList.toggle('on', Number(d.dataset.specDot) === i));
  };
  const cycleSpec = () => { clearInterval(specTimer); if (!reduced && SIGNATURE.length > 1) specTimer = setInterval(() => showSpec((spec + 1) % SIGNATURE.length), 6500); };
  cycleSpec();
  timers.push(() => clearInterval(specTimer));

  on(root, 'click', (e) => {
    const chip = e.target.closest('[data-svc]'); if (chip) { showService(Number(chip.dataset.svc)); cycleServices(); }
    const dot = e.target.closest('[data-spec-dot]'); if (dot) { showSpec(Number(dot.dataset.specDot)); cycleSpec(); }
  });

  timers.push(bookingDemo($('[data-booking]', root), reduced));
  timers.push(bindSliders(root, reduced));

  return () => { timers.forEach((off) => off()); page.cleanup(); };
}

// ── Booking motion graphic (from the Topview template) ─────────────────────
// Dates are written in, the pointer checks 2–5 (already booked), lands on the 7th,
// picks "Keynote" and the request is sent. Loops while the calendar is on screen.
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
function bookingMonth() {
  const now = new Date();
  for (let i = 0; i < 36; i++) { const d = new Date(now.getFullYear(), now.getMonth() + i, 7); if (d.getDay() === 1 && d > now) return d; }
  return new Date(now.getFullYear(), now.getMonth() + 1, 7);
}
function bookingDemo(root, reduced) {
  if (!root) return () => {};
  const when = bookingMonth();
  const prevLast = new Date(when.getFullYear(), when.getMonth(), 0).getDate();
  const q = (sel) => root.querySelector(sel);
  q('[data-bk-month]').textContent = `${MONTHS[when.getMonth()]} ${when.getFullYear()}`;
  q('[data-bk-when]').textContent = `Keynote · Monday 7 ${MONTHS[when.getMonth()]}`;
  const days = [{ n: prevLast, muted: true }, ...Array.from({ length: 20 }, (_, i) => ({ n: i + 1 }))];
  const grid = q('[data-bk-grid]');
  grid.innerHTML = days.map((d) => `<span class="${d.muted ? 'muted' : ''}" data-n="${d.muted ? '' : d.n}"></span>`).join('');
  const cells = [...grid.children];
  const cell = (n) => cells.find((x) => x.dataset.n === String(n));
  const slots = [...q('[data-bk-slots]').children];
  const cursor = q('[data-bk-cursor]'); const status = q('[data-bk-status]'); const done = q('[data-bk-done]');

  let token = 0;
  const sleep = (ms, t) => new Promise((res, rej) => setTimeout(() => (t === token ? res() : rej(new Error('stop'))), ms));
  const point = (node) => {
    const a = root.getBoundingClientRect(); const b = node.getBoundingClientRect();
    cursor.style.transform = `translate(${b.left - a.left + b.width * 0.55}px, ${b.top - a.top + b.height * 0.55}px)`;
  };
  const setStatus = (text, tone = '') => { status.textContent = text; status.className = `bk-status ${tone}`; status.classList.remove('swap'); void status.offsetWidth; status.classList.add('swap'); };
  function reset() {
    root.classList.remove('booked', 'slots-on', 'cursor-on');
    cells.forEach((x, i) => { x.textContent = ''; x.className = days[i].muted ? 'muted' : ''; });
    slots.forEach((x) => x.classList.remove('pick'));
    done.classList.remove('show');
    setStatus('Checking her calendar');
  }
  async function run(t) {
    reset();
    await sleep(500, t);
    for (let i = 0; i < cells.length; i++) { cells[i].textContent = days[i].n; cells[i].classList.add('w'); await sleep(55, t); }
    await sleep(350, t);
    root.classList.add('cursor-on');
    for (const n of [2, 3, 4, 5]) {
      const x = cell(n); point(x); await sleep(380, t);
      x.classList.add('hover'); setStatus(`${n} ${MONTHS[when.getMonth()].slice(0, 3)} · on stage`, 'full');
      await sleep(330, t); x.classList.remove('hover'); x.classList.add('full');
    }
    const seven = cell(7); point(seven); await sleep(520, t);
    seven.classList.add('pick'); setStatus('Monday 7 · available', 'open');
    await sleep(650, t);
    root.classList.add('slots-on');
    await sleep(600, t);
    point(slots[0]); await sleep(520, t);
    slots[0].classList.add('pick'); setStatus('Keynote selected', 'open');
    await sleep(600, t);
    root.classList.remove('cursor-on');
    root.classList.add('booked'); done.classList.add('show'); setStatus('Request sent', 'open');
    await sleep(3200, t);
  }
  async function loop() {
    const t = ++token;
    try { while (t === token) await run(t); } catch (e) { if (e.message !== 'stop') console.error('booking animation', e); }
  }
  if (reduced) {
    cells.forEach((x, i) => { x.textContent = days[i].n; });
    [2, 3, 4, 5].forEach((n) => cell(n).classList.add('full')); cell(7).classList.add('pick');
    root.classList.add('slots-on', 'booked'); slots[0].classList.add('pick'); done.classList.add('show'); setStatus('Request sent', 'open');
    return () => {};
  }
  let playing = false;
  const seen = new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !playing) { playing = true; loop(); }
    if (!e.isIntersecting && playing) { playing = false; token++; }
  }, { threshold: 0.35 });
  seen.observe(root);
  return () => { token++; seen.disconnect(); };
}
