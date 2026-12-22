// /keypole: the people who build and maintain this website. A self-contained page (no database, no
// shared header) with a mock website that rebuilds itself per niche and a form that emails the enquiry.
import { html, mount, $, $$, busy } from '../core/dom.js';
import { icon } from '../components/ui.js';
import { themeIcon } from '../core/theme.js';
import { KEYPOLE } from '../config/keypole.js';
import { api } from '../services/api.js';

// layout: a = copy left, b = copy right, c = full-width banner
const NICHES = [
  { name: 'Speakers', word: 'speakers', ic: 'mic', layout: 'a', url: 'yourname.com', head: 'Own every stage.', cta: 'Book me', tiles: [['calendar-check', 'Bookings'], ['video', 'Talks'], ['book-open', 'Books']] },
  { name: 'Finance', word: 'finance firms', ic: 'landmark', layout: 'b', url: 'yourfirm.com', head: 'Money, made clear.', cta: 'Talk to us', tiles: [['lock', 'Client portal'], ['chart-line', 'Reports'], ['file-check', 'Documents']] },
  { name: 'NGOs', word: 'NGOs', ic: 'hand-heart', layout: 'c', url: 'yourcause.org', head: 'Small acts, big change.', cta: 'Donate', tiles: [['hand-coins', 'Donations'], ['users-round', 'Volunteers'], ['globe', 'Impact']] },
  { name: 'Tech', word: 'tech startups', ic: 'zap', layout: 'a', url: 'yourapp.io', head: 'Built to scale.', cta: 'Start now', tiles: [['layout-dashboard', 'Dashboard'], ['database', 'Data'], ['bot', 'Support']] },
  { name: 'Shops', word: 'online shops', ic: 'shopping-bag', layout: 'c', url: 'yourshop.com', head: 'Made to be wanted.', cta: 'Shop now', tiles: [['package', 'Orders'], ['credit-card', 'Payments'], ['truck', 'Delivery']] },
  { name: 'Schools', word: 'schools', ic: 'book-open', layout: 'b', url: 'yourschool.org', head: 'Learn without limits.', cta: 'Enrol', tiles: [['clipboard-check', 'Admissions'], ['calendar-days', 'Timetable'], ['messages-square', 'Parents']] },
  { name: 'Clinics', word: 'clinics', ic: 'heart-pulse', layout: 'a', url: 'yourclinic.com', head: 'Care, right on time.', cta: 'Book a visit', tiles: [['calendar-clock', 'Visits'], ['file-heart', 'Records'], ['bell', 'Reminders']] },
  { name: 'Communities', word: 'communities', ic: 'users-round', layout: 'c', url: 'yourpeople.org', head: 'You belong here.', cta: 'Join us', tiles: [['user-plus', 'Members'], ['ticket', 'Events'], ['radio', 'Live']] },
];
const FIELDS = ['Finance', 'Technology', 'Public speaking', 'NGOs & charities', 'Health', 'Education', 'Retail', 'Hospitality', 'Real estate', 'Faith & community', 'Events', 'Creators'];
const STEPS = [
  ['message-circle', 'Tell us the dream', 'One message is enough. What you do, who you serve and what you want people to do.'],
  ['feather', 'See it take shape', 'We design around your brand and your audience, and refine it with you.'],
  ['zap', 'We build it', 'Fast, secure and beautiful on every phone, tablet and laptop.'],
  ['shield-check', 'We look after it', 'Launch is the beginning. We maintain, update and improve it.'],
];
const NEEDS = ['Website', 'Online shop', 'Booking system', 'Client portal', 'Business system', 'Community platform', 'Redesign', 'Not sure yet'];
const WHO = ['Individual', 'Business', 'NGO or charity', 'School', 'Faith or community group'];

const whatsapp = (text) => `https://wa.me/${KEYPOLE.whatsapp}?text=${encodeURIComponent(text)}`;
const HELLO = `Hi ${KEYPOLE.name}, I saw Pamela Robinson's website and I'd like to get started.`;

const loadStyles = () => new Promise((done) => {
  if ($('link[data-keypole]')) { done(); return; }
  const l = Object.assign(document.createElement('link'), { rel: 'stylesheet', href: '/styles/keypole.css', onload: done, onerror: done });
  l.dataset.keypole = '';
  document.head.append(l);
});

const whatsappPill = (cls, label) => (KEYPOLE.whatsapp ? html`<a class="pill ${cls}" href="${whatsapp(HELLO)}" target="_blank" rel="noopener" data-wa>${icon('message-circle')}${label}</a>` : '');
const tiles = (n) => n.tiles.map(([ic, t]) => html`<div>${icon(ic)}<span>${t}</span></div>`);

export default async function keypole({ el }) {
  await loadStyles();
  const first = NICHES[0];
  mount(el, html`<div class="site kp">
    <header class="kp-head"><div class="site-wrap">
      <a class="kp-mark" href="/keypole" aria-label="${KEYPOLE.name}"><i aria-hidden="true">K</i><span>Keypole<small>Technologies</small></span></a>
      <a class="kp-back" href="/" aria-label="Back to Pamela Robinson">${icon('arrow-left')}<span>Pamela Robinson</span></a>
      <button class="icon-btn kp-theme" data-theme-toggle aria-label="Switch theme" title="Switch theme">${icon(themeIcon())}</button>
      <a class="pill pill-gold pill-sm" href="#start">Get started</a>
    </div></header>

    <main id="main">
      <section class="kp-hero">
        <div class="kp-orbit" aria-hidden="true"><i></i><i></i><i></i></div>
        <div class="site-wrap kp-hero-grid">
          <div>
            <span class="kp-eyebrow load-up">Websites & systems, built and maintained</span>
            <h1 class="load-up" style="--d-delay:.08s">We build stunning websites for <span class="kp-word" data-word>${first.word}</span></h1>
            <p class="load-up" style="--d-delay:.16s">For individuals and businesses, in any field. We design websites and systems that stop people mid-scroll, bring your online community together and turn visitors into clients.</p>
            <div class="kp-cta load-up" style="--d-delay:.24s"><a class="pill pill-gold pill-shine" href="#start">${icon('sparkles')}Get started today</a>${whatsappPill('kp-ghost', 'WhatsApp us')}<a class="pill kp-ghost" href="#build">See what we build</a></div>
          </div>
          <div class="kp-stage load-scale" style="--d-delay:.15s" data-stage aria-hidden="true">
            <div class="kp-tilt">
              <div class="kp-browser" data-mock data-layout="a">
                <div class="kp-bar"><i></i><i></i><i></i><span>${icon('lock')}<b data-m="url">${first.url}</b></span></div>
                <div class="kp-view">
                  <div class="km-art"><span data-m="art">${icon(first.ic)}</span></div>
                  <div class="km-copy"><b data-m="head">${first.head}</b><i></i><i></i><em data-m="cta">${first.cta}</em></div>
                  <div class="km-tiles" data-m="tiles">${tiles(first)}</div>
                </div>
              </div>
              <div class="kp-phone"><div class="kp-phone-art"><span data-m="part">${icon(first.ic)}</span></div><b data-m="phead">${first.head}</b><i></i><em data-m="pcta">${first.cta}</em></div>
              <div class="kp-note"><span>${icon('check')}</span><div><b data-m="note">${first.tiles[0][1]}</b><small>built right in</small></div></div>
            </div>
          </div>
          <div class="kp-niches load-up" style="--d-delay:.3s" role="group" aria-label="Preview a website for">
            ${NICHES.map((n, i) => html`<button type="button" class="${i ? '' : 'on'}" data-niche="${i}" aria-pressed="${i ? 'false' : 'true'}">${icon(n.ic)}${n.name}</button>`)}
          </div>
        </div>
      </section>

      <div class="kp-ticker" aria-hidden="true"><div>${[...FIELDS, ...FIELDS].map((f) => html`<span>${f}</span>`)}</div></div>

      <section class="site-sec" id="build"><div class="site-wrap">
        <div class="kp-title reveal"><h2>If you can picture it, <span>we can build it.</span></h2><p>One team for the website people see and the system that runs behind it.</p></div>
        <div class="kp-bento">
          <article class="kb kb-web reveal"><div><h3>Websites with presence</h3><p>Designed around you, never a template with your logo on it. Quick to load, easy to find and gorgeous on a phone.</p></div><div class="kb-screens" aria-hidden="true"><i></i><i></i><i></i></div></article>
          <article class="kb kb-sys reveal" style="--d-delay:.06s"><div class="kb-bars" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div><h3>Systems & dashboards</h3><p>Run bookings, clients, content and reports from one private place.</p></article>
          <article class="kb reveal" style="--d-delay:.12s"><span class="kb-ic">${icon('lock')}</span><h3>Client portals</h3><p>Give every client their own secure space.</p></article>
          <article class="kb reveal"><span class="kb-ic">${icon('calendar-check')}</span><h3>Bookings & payments</h3><p>Let people say yes while you sleep.</p></article>
          <article class="kb reveal" style="--d-delay:.06s"><span class="kb-ic">${icon('bot')}</span><h3>Smart assistants</h3><p>Answer visitors' questions day and night.</p></article>
          <article class="kb reveal" style="--d-delay:.12s"><span class="kb-ic">${icon('shield-check')}</span><h3>Care & maintenance</h3><p>Updates, security and improvements, handled.</p></article>
          <article class="kb kb-com reveal"><div><h3>Online communities that come alive</h3><p>Events, newsletters, members and messages, so your audience becomes a community that keeps coming back.</p></div><div class="kb-chat" aria-hidden="true"><span>When is the next event?</span><span>Saturday! Saved you a seat.</span><span>Bringing two friends</span></div></article>
        </div>
      </div></section>

      <section class="kp-proof"><div class="site-wrap">
        <div class="reveal-left" aria-hidden="true"><div class="kp-browser"><div class="kp-bar"><i></i><i></i><i></i><span>${icon('lock')}<b>pamela-fusionforce.com</b></span></div><div class="kp-pam"><b>The Executive<br><span>Identity Architect</span></b><i></i><img src="/assets/img/pamela-hero.webp" alt="" loading="lazy" width="1000" height="1048"></div></div></div>
        <div class="reveal-right"><h2>You are already inside our work.</h2><p>We built Pamela Robinson's website, and we maintain it. Behind its pages there is a complete system.</p>
          <ul><li>${icon('layout-dashboard')}An admin for every word, photo and event</li><li>${icon('user-round')}A private portal for clients</li><li>${icon('calendar-heart')}Booking requests and newsletter sign-ups</li><li>${icon('message-circle')}An assistant that answers visitors</li></ul>
          <a class="pill pill-light" href="/">${icon('eye')}Explore Pamela's website</a></div>
      </div></section>

      <section class="site-sec"><div class="site-wrap">
        <div class="kp-title reveal"><h2>From first message <span>to launch day.</span></h2></div>
        <ol class="kp-steps">${STEPS.map(([ic, t, d], i) => html`<li class="reveal" style="--d-delay:${i * 0.08}s"><span>${icon(ic)}</span><h3>${t}</h3><p>${d}</p></li>`)}</ol>
      </div></section>

      <section class="kp-start" id="start"><div class="site-wrap">
        <div class="kp-title reveal"><h2>Get started <span>today.</span></h2><p>Tap a few answers, tell us who you are and press send. We take it from there.</p></div>
        <form class="kp-brief reveal" data-brief novalidate>
          <div class="kp-ask">
            <fieldset><legend>What do you need?</legend><div class="kp-picks">${NEEDS.map((n) => html`<label><input type="checkbox" name="needs" value="${n}"><span>${n}</span></label>`)}</div></fieldset>
            <fieldset><legend>Who is it for?</legend><div class="kp-picks">${WHO.map((n) => html`<label><input type="radio" name="who" value="${n}"><span>${n}</span></label>`)}</div></fieldset>
            <label class="kp-field"><span>Your idea, in a sentence or two</span><textarea class="input" name="about" rows="3" maxlength="600" placeholder="I run a… and I want people to…"></textarea></label>
          </div>
          <div class="kp-you" data-you>
            <label class="kp-field"><span>Your name</span><input class="input" name="name" maxlength="80" autocomplete="name"></label>
            <label class="kp-field"><span>Your email</span><input class="input" name="email" type="email" maxlength="120" autocomplete="email"></label>
            <label class="kp-field"><span>Phone or WhatsApp (optional)</span><input class="input" name="phone" type="tel" maxlength="30" autocomplete="tel"></label>
            <input class="hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
            <p class="kp-err" data-err role="alert" hidden></p>
            <button class="pill kp-go" type="submit">${icon('send')}Send my request</button>
            ${whatsappPill('kp-wa', 'Or WhatsApp us')}
            <small>We only use your details to reply to you.</small>
          </div>
        </form>
      </div></section>
    </main>

    <footer class="kp-foot"><div class="site-wrap"><b>${KEYPOLE.name}</b><a href="#start">Get started</a><a href="/">Back to Pamela Robinson</a></div></footer>
  </div>`);

  const root = $('.kp', el);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const off = [];
  const on = (t, type, fn, o) => { t.addEventListener(type, fn, o); off.push(() => t.removeEventListener(type, fn, o)); };

  const head = $('.kp-head', root);
  const onScroll = () => head.classList.toggle('scrolled', scrollY > 12);
  on(window, 'scroll', onScroll, { passive: true });
  onScroll();

  const seen = new IntersectionObserver((list) => list.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); } }), { threshold: 0.12 });
  $$('.reveal, .reveal-left, .reveal-right', root).forEach((n) => seen.observe(n));
  off.push(() => seen.disconnect());

  // The mock website rebuilds itself for each niche: on a timer, or when one is chosen.
  let at = 0; let timer = 0;
  const swap = (n, content) => { mount(n, content); n.classList.remove('kp-in'); void n.offsetWidth; n.classList.add('kp-in'); };
  const part = (k, content) => swap($(`[data-m="${k}"]`, root), content);
  const show = (i) => {
    at = i;
    const n = NICHES[i];
    $('[data-mock]', root).dataset.layout = n.layout;
    swap($('[data-word]', root), n.word);
    Object.entries({ url: n.url, head: n.head, cta: n.cta, phead: n.head, pcta: n.cta, note: n.tiles[0][1], art: icon(n.ic), part: icon(n.ic), tiles: tiles(n) }).forEach(([k, v]) => part(k, v));
    $$('[data-niche]', root).forEach((b, k) => { b.classList.toggle('on', k === i); b.setAttribute('aria-pressed', String(k === i)); });
  };
  const cycle = () => { clearInterval(timer); if (!reduced) timer = setInterval(() => { if (!document.hidden && scrollY < innerHeight) show((at + 1) % NICHES.length); }, 5000); };
  cycle();
  off.push(() => clearInterval(timer));
  on(root, 'click', (e) => { const b = e.target.closest('[data-niche]'); if (b) { show(Number(b.dataset.niche)); cycle(); } });

  // The mock leans gently towards the pointer.
  if (!reduced && matchMedia('(hover: hover)').matches) {
    const stage = $('[data-stage]', root);
    on($('.kp-hero', root), 'pointermove', (e) => { stage.style.setProperty('--rx', `${(0.5 - e.clientY / innerHeight) * 8}deg`); stage.style.setProperty('--ry', `${(e.clientX / innerWidth - 0.5) * 12}deg`); });
  }

  // The form goes to our own server, which emails the enquiry. The inbox address is never in the page.
  const form = $('[data-brief]', root);
  const err = $('[data-err]', root);
  const fail = (text, field) => { err.textContent = text; err.hidden = false; if (field) { field.setAttribute('aria-invalid', 'true'); field.focus(); } };
  on(form, 'submit', (e) => {
    e.preventDefault();
    err.hidden = true;
    $$('[aria-invalid]', form).forEach((n) => n.removeAttribute('aria-invalid'));
    const d = new FormData(form); const v = (k) => String(d.get(k) || '').trim();
    if (!v('name')) { fail('Please tell us your name.', form.elements.name); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v('email'))) { fail('Please enter a valid email so we can reply.', form.elements.email); return; }
    busy($('button[type=submit]', form), async () => {
      try {
        await api.post('/leads', { needs: d.getAll('needs'), who: v('who'), about: v('about'), name: v('name'), email: v('email'), phone: v('phone'), website: v('website') });
        mount($('[data-you]', form), html`<div class="kp-done" role="status"><span>${icon('check')}</span><h3>Thank you, ${v('name').split(' ')[0]}!</h3><p>Your request is on its way to us. We will reply to ${v('email')}.</p></div>`);
      } catch (x) { fail(x.message); }
    });
  });

  return () => off.forEach((f) => f());
}
