// Pamela Robinson · Fusion Force: application entry point and route table.
// Every page has a clean URL; Cloudflare Pages serves index.html for all of them.
import { available } from './services/env.js';
import { content } from './services/content.js';
import { configure, start, render } from './core/router.js';
import { session, isStaff, isClient, homeFor } from './core/session.js';
import { toggleTheme, themeIcon } from './core/theme.js';
import { icon } from './components/ui.js';
import { mount } from './core/dom.js';

const site = (name) => () => import(`./site/${name}.js`);
const admin = (name) => () => import(`./admin/${name}.js`);
const portal = (name) => () => import(`./portal/${name}.js`);

const routes = [
  // Public website
  { path: '/', load: site('home') },
  { path: '/about', load: site('about') },
  { path: '/speaking', load: site('speaking') },
  { path: '/speaking/:slug', load: site('topic') },
  { path: '/events', load: site('events') },
  { path: '/events/:slug', load: site('event') },
  { path: '/books', load: site('books') },
  { path: '/media', load: site('media') },
  { path: '/videos', load: site('videos') },
  { path: '/insights', load: site('insights') },
  { path: '/insights/:id', load: site('article') },
  { path: '/contact', load: site('contact') },
  { path: '/expressions', load: site('expressions') },
  { path: '/newsletter', load: site('newsletter') },
  { path: '/testimonials', load: site('testimonials') },
  { path: '/privacy', load: site('legal') },
  { path: '/terms', load: site('legal') },
  { path: '/keypole', load: site('keypole'), noBot: true },
  { path: '/setup', load: site('setup'), title: 'Set up', noTrack: true },
  { path: '/signin', load: site('signin'), guestOnly: true, noTrack: true },
  { path: '/register', load: site('register'), noTrack: true },

  // Client portal
  { path: '/portal', load: portal('home'), area: 'portal', nav: '', title: 'My portal' },
  { path: '/portal/requests', load: portal('requests'), area: 'portal', nav: 'requests', title: 'My requests' },
  { path: '/portal/messages', load: portal('messages'), area: 'portal', nav: 'messages', title: 'Messages' },
  { path: '/portal/messages/:id', load: portal('messages'), area: 'portal', nav: 'messages', title: 'Messages' },
  { path: '/portal/resources', load: portal('resources'), area: 'portal', nav: 'resources', title: 'Resources' },
  { path: '/portal/profile', load: portal('profile'), area: 'portal', nav: 'profile', title: 'My profile' },

  // Admin (team only)
  { path: '/admin/signin', load: site('signin'), title: 'Team sign-in', teamDoor: true, noTrack: true },
  { path: '/admin', load: admin('dashboard'), area: 'admin', nav: '', title: 'Dashboard' },
  { path: '/admin/analytics', load: admin('analytics'), area: 'admin', nav: 'analytics', title: 'Visitors & analytics' },
  { path: '/admin/requests', load: admin('requests'), area: 'admin', nav: 'requests', title: 'Booking requests' },
  { path: '/admin/messages', load: admin('messages'), area: 'admin', nav: 'messages', title: 'Client messages' },
  { path: '/admin/messages/:id', load: admin('messages'), area: 'admin', nav: 'messages', title: 'Client messages' },
  { path: '/admin/clients', load: admin('clients'), area: 'admin', nav: 'clients', title: 'Clients' },
  { path: '/admin/subscribers', load: admin('subscribers'), area: 'admin', nav: 'subscribers', title: 'Subscribers' },
  { path: '/admin/expressions', load: admin('expressions'), area: 'admin', nav: 'expressions', title: 'Expressions', adminOnly: true },
  { path: '/admin/partners', load: admin('partners'), area: 'admin', nav: 'partners', title: 'Partners & sponsors' },
  { path: '/admin/newsletters', load: admin('newsletters'), area: 'admin', nav: 'newsletters', title: 'Newsletter issues' },
  { path: '/admin/content', load: admin('content'), area: 'admin', nav: 'content', title: 'Website content', adminOnly: true },
  { path: '/admin/speaking', load: admin('speaking'), area: 'admin', nav: 'speaking', title: 'Speaking & training', adminOnly: true },
  { path: '/admin/events', load: admin('events'), area: 'admin', nav: 'events', title: 'Events' },
  { path: '/admin/books', load: admin('books'), area: 'admin', nav: 'books', title: 'Books', adminOnly: true },
  { path: '/admin/testimonials', load: admin('testimonials'), area: 'admin', nav: 'testimonials', title: 'Testimonials' },
  { path: '/admin/press', load: admin('press'), area: 'admin', nav: 'press', title: 'Press features' },
  { path: '/admin/videos', load: admin('videos'), area: 'admin', nav: 'videos', title: 'Videos' },
  { path: '/admin/gallery', load: admin('gallery'), area: 'admin', nav: 'gallery', title: 'Gallery' },
  { path: '/admin/insights', load: admin('insights'), area: 'admin', nav: 'insights', title: 'Insights' },
  { path: '/admin/media', load: admin('media'), area: 'admin', nav: 'media', title: 'Media library' },
  { path: '/admin/security', load: admin('security'), area: 'admin', nav: 'security', title: 'Site security', adminOnly: true },
  { path: '/admin/team', load: admin('team'), area: 'admin', nav: 'team', title: 'Team', adminOnly: true },
  { path: '/admin/activity', load: admin('activity'), area: 'admin', nav: 'activity', title: 'Activity log', adminOnly: true },
  { path: '/admin/account', load: admin('account'), area: 'admin', nav: 'account', title: 'My account' },
];
const notFound = { path: '*', load: site('not-found') };

const next = () => encodeURIComponent(location.pathname + location.search);

// Sign-in state needs the Firebase SDK, so public pages never wait for it: they render straight away
// and the header link is updated once the session is known. Portal, admin and sign-in pages do wait.
let authReady = null;
let shell = null; // the portal / admin frame, loaded with the first portal or admin page
const ready = () => (authReady ||= import('./services/auth.js').then(async ({ initAuth, onSessionChange }) => {
  await initAuth();
  // Re-render when a session ends elsewhere (sign-out in another tab, deactivated account).
  onSessionChange(() => { if (!session.user && /^\/(admin|portal)/.test(location.pathname)) render(); });
}));

async function guard(route) {
  if (route.area || route.noTrack) await ready();
  if (route.area) shell ||= await import('./components/shell.js');
  if (route.area === 'admin') {
    if (!available || !session.user || !isStaff()) return `/admin/signin?next=${next()}`;
    if (route.adminOnly && session.role !== 'admin') return '/admin';
  }
  if (route.area === 'portal') {
    if (!available || !session.user) return `/signin?next=${next()}`;
    if (isStaff()) return '/admin';
    if (!isClient()) return '/register?step=profile';
  }
  if (route.teamDoor && isStaff()) return '/admin';
  if (route.guestOnly && session.user && session.role) return homeFor();
  return null;
}

function outlet(route) {
  if (route.area || route.noTrack || route.noBot) import('./site/chatbot.js').then((m) => m.hideBot()).catch(() => {});
  if (route.area) return shell.shellOutlet(route);
  shell?.destroyShell();
  return document.getElementById('app');
}

// Search metadata for public pages, then anonymous page-view counts for the admin dashboard
// (public pages only, once per page per visit).
function track(route, path) {
  if (route.area || route.noTrack) return;
  import('./core/head.js').then(({ applyHead }) => applyHead(path)).catch(() => {});
  ready().catch((e) => console.warn('session', e)).then(() => { refreshAccountLinks(); count(path); });
}

function count(path) {
  import('./services/firebase.js').then((m) => m.startAnalytics()).catch(() => {});
  if (!available || isStaff()) return; // the team's own visits are not counted
  try {
    const seen = JSON.parse(sessionStorage.getItem('ff.seen') || '[]');
    if (seen.includes(path)) return;
    const first = seen.length === 0;
    sessionStorage.setItem('ff.seen', JSON.stringify([...seen, path].slice(-50)));
    fetch('/api/track', {
      method: 'POST', headers: { 'content-type': 'application/json' }, keepalive: true,
      body: JSON.stringify({
        path, first, device: matchMedia('(max-width: 760px)').matches ? 'mobile' : 'desktop',
        // Only the referring site's host name, and only on the first page of a visit.
        ref: first && document.referrer ? (() => { try { const h = new URL(document.referrer).hostname; return h === location.hostname ? '' : h; } catch { return ''; } })() : undefined,
      }),
    }).catch(() => {});
  } catch { /* storage blocked: skip */ }
}

function refreshAccountLinks() {
  if (!session.role) return;
  import('./site/layout.js').then(({ accountLink, drawerAccountLink }) => {
    document.querySelectorAll('[data-account]').forEach((n) => mount(n, n.dataset.account === 'drawer' ? drawerAccountLink() : accountLink()));
  }).catch(() => {});
}

// Theme switches on public pages and sign-in screens (the admin shell has its own).
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-theme-toggle]');
  if (!b) return;
  toggleTheme();
  document.querySelectorAll('[data-theme-toggle]').forEach((x) => mount(x, icon(themeIcon())));
});

// Phones show tables as stacked cards: each cell carries its column name (read by the CSS).
function labelTables(root) {
  root.querySelectorAll?.('table.table:not([data-labelled])').forEach((t) => {
    const heads = [...t.querySelectorAll('thead th')].map((th) => th.textContent.trim());
    t.querySelectorAll('tbody tr').forEach((tr) => [...tr.children].forEach((td, i) => { if (heads[i] && !td.dataset.label) td.dataset.label = heads[i]; }));
    t.dataset.labelled = '1';
  });
}
new MutationObserver((list) => {
  for (const m of list) for (const n of m.addedNodes) if (n.nodeType === 1) { labelTables(n.matches?.('table') ? n.parentElement : n); }
}).observe(document.getElementById('app'), { childList: true, subtree: true });

async function boot() {
  configure(routes, { guard, outlet, notFound, after: track });
  if (!/^\/(admin|portal|signin|register|setup|keypole)(\/|$)/.test(location.pathname)) content(); // fetched while the page module loads
  await start();
}

boot().catch((e) => {
  console.error(e);
  document.getElementById('app').innerHTML = '<div style="padding:3rem;font-family:sans-serif;text-align:center"><h2>Something went wrong</h2><p>Please refresh the page, or email info@pamela-fusionforce.com.</p></div>';
});
