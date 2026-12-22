// Workspace shell for the client portal and the admin side: dark brand-blue sidebar + top bar.
// It persists while moving between pages of the same area; only the content outlet is replaced.
import { html, mount, $, $$, actions } from '../core/dom.js';
import { session, isAdmin } from '../core/session.js';
import { fmtClock } from '../core/format.js';
import { icon, avatar } from './ui.js';
import { signOutUser } from '../services/auth.js';
import * as db from '../services/db.js';
import { navigate } from '../core/router.js';
import { toggleTheme, themeIcon, themeLabel } from '../core/theme.js';

const AREAS = {
  portal: {
    base: '/portal', icon: 'user-round',
    nav: [
      ['My portal', [
        { path: '', label: 'Overview', icon: 'layout-dashboard' },
        { path: 'requests', label: 'My requests', icon: 'calendar-heart' },
        { path: 'messages', label: 'Messages', icon: 'messages-square', badge: 'client-msgs' },
        { path: 'resources', label: 'Resources', icon: 'folder-open' },
        { path: 'profile', label: 'My profile', icon: 'user-cog' },
      ]],
      ['Fusion Force', [
        { href: '/contact', label: 'Book Pamela', icon: 'calendar-plus' },
        { href: '/speaking', label: 'Speaking & programmes', icon: 'mic' },
        { href: '/events', label: 'Events', icon: 'calendar-days' },
      ]],
    ],
  },
  admin: {
    base: '/admin', icon: 'shield-check',
    nav: [
      ['Overview', [
        { path: '', label: 'Dashboard', icon: 'layout-dashboard' },
        { path: 'analytics', label: 'Visitors & analytics', icon: 'chart-line' },
      ]],
      ['Inbox', [
        { path: 'requests', label: 'Booking requests', icon: 'calendar-heart', badge: 'new' },
        { path: 'messages', label: 'Client messages', icon: 'messages-square', badge: 'unread' },
        { path: 'clients', label: 'Clients', icon: 'contact' },
        { path: 'subscribers', label: 'Subscribers', icon: 'mail-check' },
      ]],
      ['Website', [
        { path: 'content', label: 'Content, SEO & FAQs', icon: 'pencil', admin: true },
        { path: 'speaking', label: 'Speaking & training', icon: 'mic', admin: true },
        { path: 'events', label: 'Events', icon: 'calendar-days' },
        { path: 'expressions', label: 'Expressions', icon: 'heart-handshake', admin: true },
        { path: 'partners', label: 'Partners & sponsors', icon: 'award' },
        { path: 'books', label: 'Books', icon: 'book-open', admin: true },
        { path: 'newsletters', label: 'Newsletter issues', icon: 'newspaper' },
        { path: 'testimonials', label: 'Testimonials', icon: 'quote' },
        { path: 'videos', label: 'Videos (YouTube)', icon: 'video' },
        { path: 'press', label: 'Press features', icon: 'tv' },
        { path: 'gallery', label: 'Gallery', icon: 'images' },
        { path: 'insights', label: 'Insights', icon: 'feather' },
        { path: 'media', label: 'Media library', icon: 'image' },
      ]],
      ['Administration', [
        { path: 'security', label: 'Site security', icon: 'shield-check', admin: true },
        { path: 'team', label: 'Team accounts', icon: 'users-round', admin: true },
        { path: 'activity', label: 'Activity log', icon: 'history', admin: true },
        { path: 'account', label: 'My account', icon: 'user-cog' },
      ]],
    ],
  },
};

let current = null;
const collapsedPref = () => { try { return localStorage.getItem('ff.side.collapsed') === '1'; } catch { return false; } };

export function destroyShell() {
  if (!current) return;
  current.subs.forEach((off) => off());
  clearInterval(current.timer);
  current = null;
}

function build(areaId) {
  const area = AREAS[areaId];
  const app = document.getElementById('app');
  const roleName = session.role === 'admin' ? 'Administrator' : session.role === 'staff' ? 'Team member' : (session.client?.organization || 'Client');
  mount(app, html`
    <div class="shell ${collapsedPref() ? 'collapsed' : ''}">
      <aside class="side">
        <a class="side-brand" href="/"><img src="/assets/brand/mark.svg" alt="Fusion Force logo" width="40" height="40"><div><strong>FUSION FORCE</strong><span>Pamela Robinson</span></div></a>
        <div class="side-ws">${icon(area.icon)}<div><span>${areaId === 'admin' ? 'Workspace' : 'Welcome'}</span><b>${areaId === 'admin' ? 'Admin' : session.name.split(' ')[0]}</b></div></div>
        <nav class="side-nav">
          ${area.nav.map(([group, items]) => {
            const visible = items.filter((it) => !it.admin || isAdmin());
            return visible.length ? html`<div class="side-group">${group}</div>${visible.map((it) => (it.href
              ? html`<a class="side-link ext" href="${it.href}" title="${it.label}">${icon(it.icon)}<span>${it.label}</span></a>`
              : html`<a class="side-link" href="${area.base}${it.path ? `/${it.path}` : ''}" data-nav="${it.path}" title="${it.label}">${icon(it.icon)}<span>${it.label}</span>${it.badge ? html`<b class="count hidden" data-badge="${it.badge}"></b>` : ''}</a>`))}` : '';
          })}
        </nav>
        <div class="side-foot">
          <a class="side-link" href="/">${icon('globe')}<span>View website</span></a>
          <button class="side-collapse" data-action="collapse" title="Collapse menu">${icon('chevrons-left')}<span>Collapse menu</span></button>
        </div>
      </aside>
      <div class="main">
        <header class="top">
          <button class="icon-btn menu-toggle" data-action="menu" aria-label="Menu">${icon('menu')}</button>
          <span class="crumb" data-crumb></span>
          <span class="grow"></span>
          ${areaId === 'admin' ? html`<span class="clock" data-clock></span>` : html`<a class="site-back" href="/contact">${icon('calendar-plus')}<span>New request</span></a>`}
          <button class="icon-btn" data-action="theme" aria-label="${themeLabel()}" title="${themeLabel()}">${icon(themeIcon())}</button>
          <div class="pop">
            <button class="top-user" data-action="user">${avatar(session.name, '', session.client?.photo || '')}<span class="who"><b>${session.name}</b><span>${roleName}</span></span></button>
          </div>
        </header>
        <main class="content" id="outlet"></main>
      </div>
    </div>`);

  const shell = $('.shell', app);
  const subs = [];
  const closeMenus = () => $$('.menu', shell).forEach((m) => m.remove());
  const outside = (e) => { if (!e.target.closest('.pop')) closeMenus(); };
  document.addEventListener('click', outside);
  subs.push(() => document.removeEventListener('click', outside));

  subs.push(actions(shell, {
    menu: () => shell.classList.toggle('nav-open'),
    collapse: () => { const on = shell.classList.toggle('collapsed'); try { localStorage.setItem('ff.side.collapsed', on ? '1' : ''); } catch { /* private mode */ } },
    user: (el) => {
      const open = $('.menu', el.parentElement);
      closeMenus();
      if (open) return;
      const menu = document.createElement('div');
      menu.className = 'menu';
      mount(menu, html`
        <div style="padding:8px 12px 10px"><b>${session.name}</b><div class="small muted">${session.email}</div></div>
        <a class="menu-item" href="${areaId === 'admin' ? '/admin/account' : '/portal/profile'}">${icon('user-cog')}${areaId === 'admin' ? 'My account' : 'My profile'}</a>
        <a class="menu-item" href="/">${icon('globe')}View website</a>
        <button class="menu-item" data-action="signout">${icon('log-out')}Sign out</button>`);
      el.parentElement.append(menu);
    },
    theme: (el) => { toggleTheme(); mount(el, icon(themeIcon())); el.title = themeLabel(); el.setAttribute('aria-label', themeLabel()); },
    signout: async () => { await signOutUser(); destroyShell(); navigate('/'); },
  }));
  shell.addEventListener('click', (e) => { if (e.target.closest('.side-link, .menu-item')) { shell.classList.remove('nav-open'); closeMenus(); } });

  const badge = (name, n) => { const b = $(`[data-badge="${name}"]`, shell); if (b) { b.textContent = n; b.classList.toggle('hidden', !n); } };
  let timer = 0;
  if (areaId === 'admin') {
    subs.push(db.watch('requests', { where: [['status', '==', 'new']] }, (rows) => badge('new', rows.length), () => {}));
    subs.push(db.watch('threads', { where: [['unreadStaff', '==', true]] }, (rows) => badge('unread', rows.length), () => {}));
    const tick = () => { const c = $('[data-clock]', shell); if (c) c.textContent = fmtClock(new Date()); };
    tick(); timer = setInterval(tick, 20_000);
  } else {
    subs.push(db.watch('threads', { where: [['uid', '==', session.uid], ['unreadClient', '==', true]] }, (rows) => badge('client-msgs', rows.length), () => {}));
  }
  current = { id: areaId, uid: session.uid, shell, subs, timer };
}

/** Returns the content outlet for a portal/admin route, (re)building the shell when needed. */
export function shellOutlet(route) {
  if (!current || current.id !== route.area || current.uid !== session.uid || !document.body.contains(current.shell)) {
    destroyShell();
    build(route.area);
  }
  $$('.side-link[data-nav]', current.shell).forEach((a) => a.classList.toggle('active', a.dataset.nav === route.nav));
  $('[data-crumb]', current.shell).textContent = route.title;
  document.title = `${route.title} · Fusion Force ${route.area === 'admin' ? 'admin' : 'portal'}`;
  return $('#outlet', current.shell);
}
