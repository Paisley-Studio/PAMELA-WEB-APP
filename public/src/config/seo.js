// Search metadata, used in two places:
//  • functions/_middleware.js rewrites <head> on Cloudflare so crawlers and link previews see it
//    (it can also merge in titles edited in Admin → Content → SEO and live data such as articles)
//  • core/head.js updates it in the browser while navigating
import { SITE, SERVICES, EVENTS, BOOKS, FAQS, PROGRAMS } from './defaults.js';

export const ORIGIN = 'https://pamela-fusionforce.com';
export const BRAND = 'Pamela Robinson · Fusion Force';
export const OG_IMAGE = `${ORIGIN}/assets/brand/og-image.jpg`;
export const FIREBASE_PROJECT = 'pamela-1b553';

export const PAGES = {
  '/': { key: 'home', title: 'Pamela Robinson | Keynote Speaker & Executive Identity Architect · Fusion Force', description: 'Pamela Robinson is a keynote speaker, leadership trainer and founder of Fusion Force LLC. Heart-centred leadership, executive presence and corporate training for audiences worldwide.', image: '/assets/brand/og-image.jpg' },
  '/about': { key: 'about', title: 'About Pamela Robinson · Keynote Speaker & Leadership Trainer', description: 'Keynote speaker, corporate and leadership trainer and hospitality sales expert with more than 15 years leading teams across the Caribbean, Asia and North America.', image: '/assets/img/portrait.jpeg', crumb: 'About' },
  '/speaking': { key: 'speaking', title: 'Speaking, Training & Programmes · Pamela Robinson', description: 'Keynote speaking, corporate training, workshops, hospitality sales support and 2026 signature programmes with Pamela Robinson. Virtual or in person.', image: '/assets/img/jetc-keynote.png', crumb: 'Speaking' },
  '/events': { key: 'events', title: 'Events · Own The Room Symposium & Expressions · Fusion Force', description: 'Own The Room Symposium and the Expressions fireside chat series: leadership experiences that elevate presence, voice and identity.', image: '/assets/img/hotel-bethlehem.jpeg', crumb: 'Events' },
  '/expressions': { key: 'expressions', title: 'Expressions Fireside Chat & HonourHer Expressions Club · Fusion Force', description: 'Expressions is Pamela Robinson\'s fireside chat series and the HonourHer Expressions Club: a safe haven for women to be seen, heard and authentically themselves.', image: '/assets/img/expressions/expressions-11.jpg', crumb: 'Expressions' },
  '/books': { key: 'books', title: 'Books by Pamela Robinson · Scripting With Faith', description: 'Scripting With Faith: A Journey to Your Dreams, and the free eBook Lead With a Heart by Pamela M. Robinson.', image: '/assets/img/scripting-with-faith.png', crumb: 'Books' },
  '/media': { key: 'media', title: 'Media & Press · Pamela Robinson on TV, Radio & Podcasts', description: 'Television, radio and podcast features in the USA, South Africa and St. Lucia, plus photos from Pamela\'s keynotes and trainings.', image: '/assets/img/jetc-keynote.png', crumb: 'Media' },
  '/videos': { key: 'videos', title: 'Videos · Pamela Robinson on Leadership & Identity', description: 'Watch Pamela Robinson\'s video series on leadership, identity, confidence and building a life and career on your own terms.', image: '/assets/img/video-M-OZAHjyLVk.webp', crumb: 'Videos' },
  '/insights': { key: 'insights', title: 'Insights from Pamela\'s Desk · Leadership & Confidence', description: 'Articles on leadership, confidence, identity, faith and hospitality from Pamela Robinson.', crumb: 'Insights' },
  '/newsletter': { key: 'newsletter', title: 'Fusion Force Monthly Newsletter · Free "Lead With a Heart" eBook', description: 'Subscribe to the Fusion Force newsletter for leadership strategies, event announcements and success stories, and get the free eBook Lead With a Heart.', image: '/assets/img/lead-with-a-heart.png', crumb: 'Newsletter' },
  '/testimonials': { key: 'testimonials', title: 'Testimonials · What Clients Say About Pamela Robinson', description: 'What event organisers, executives and audiences say after working with keynote speaker Pamela Robinson.', crumb: 'Testimonials' },
  '/contact': { key: 'contact', title: 'Book Pamela Robinson · Keynotes, Workshops & Training', description: 'Book Pamela Robinson for a keynote, workshop, corporate training, consultation or media interview. Virtual or in person; reply within 24 hours.', crumb: 'Contact' },
  '/privacy': { key: 'privacy', title: 'Privacy Policy · Fusion Force', description: 'How Fusion Force collects, uses and protects your information.', crumb: 'Privacy' },
  '/terms': { key: 'terms', title: 'Terms & Conditions · Fusion Force', description: 'Terms for using the Fusion Force website and client portal.', crumb: 'Terms' },
  '/keypole': { key: 'keypole', title: 'Keypole Technologies · Websites & Systems for Every Field', description: 'Stunning websites and systems for individuals, businesses and NGOs: finance, tech, speaking, education, retail and more. Designed, built and maintained by Keypole Technologies.', image: '/assets/img/keypole-share.jpg', crumb: 'Keypole Technologies' },
  '/signin': { title: 'Client Portal Sign-in · Fusion Force', description: 'Sign in to your Fusion Force client portal.' },
  '/register': { title: 'Create Your Client Portal · Fusion Force', description: 'Create a Fusion Force client portal to follow your booking requests and message the team.' },
};

export const NOINDEX = /^\/(admin|setup|api|portal|signin|register)(\/|$)/;

const bySlug = (list) => Object.fromEntries(list.map((x) => [x.slug, x]));
const SERVICE = bySlug(SERVICES); const EVENT = bySlug(EVENTS);

/** Built-in metadata for a path (overrides from Admin → SEO and live data are merged by the caller). */
export function metaFor(path) {
  if (PAGES[path]) return { ...PAGES[path] };
  let m = /^\/speaking\/([\w-]+)$/.exec(path);
  if (m && SERVICE[m[1]]) { const s = SERVICE[m[1]]; return { title: `${s.name} · Pamela Robinson`, description: s.summary, image: '/assets/img/jetc-keynote.png' }; }
  m = /^\/events\/([\w-]+)$/.exec(path);
  if (m && EVENT[m[1]]) { const e = EVENT[m[1]]; return { title: `${e.title} · Fusion Force`, description: e.summary, image: e.image }; }
  if (path.startsWith('/insights/')) return { title: 'Insights · Fusion Force', description: PAGES['/insights'].description };
  return null;
}

const abs = (u) => (!u ? OG_IMAGE : /^https?:\/\//.test(u) ? u : `${ORIGIN}${u}`);
export const absUrl = abs;

/** schema.org graph for a path. `live` can carry an article or event loaded from Firestore. */
export function structuredData(path, live = {}) {
  const person = {
    '@type': 'Person', '@id': `${ORIGIN}/#pamela`, name: 'Pamela Robinson', alternateName: 'Pamela M. Robinson',
    jobTitle: 'Keynote Speaker, Leadership Trainer and The Executive Identity Architect', description: SITE.description,
    url: `${ORIGIN}/about`, image: `${ORIGIN}/assets/img/portrait.jpeg`, worksFor: { '@id': `${ORIGIN}/#org` },
    knowsAbout: ['Leadership', 'Executive presence', 'Emotional intelligence', 'Hospitality sales', 'Public speaking', 'Women in leadership'],
    alumniOf: [{ '@type': 'CollegeOrUniversity', name: 'University of Salford' }, { '@type': 'CollegeOrUniversity', name: 'Penn State' }, { '@type': 'CollegeOrUniversity', name: 'Cornell University' }],
    sameAs: Object.values(SITE.socials).filter(Boolean),
  };
  const org = {
    '@type': 'ProfessionalService', '@id': `${ORIGIN}/#org`, name: 'Fusion Force LLC', url: ORIGIN, logo: `${ORIGIN}/assets/brand/icon-512.png`, image: OG_IMAGE,
    email: SITE.email, telephone: SITE.phone, founder: { '@id': `${ORIGIN}/#pamela` }, areaServed: 'Worldwide', priceRange: '$$$',
    address: { '@type': 'PostalAddress', postOfficeBoxNumber: '184', addressLocality: 'Schnecksville', addressRegion: 'PA', postalCode: '18078', addressCountry: 'US' },
    sameAs: Object.values(SITE.socials).filter(Boolean),
    hasOfferCatalog: { '@type': 'OfferCatalog', name: 'Speaking, training and programmes', itemListElement: [...SERVICES, ...PROGRAMS].map((s) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: s.name, description: s.summary, provider: { '@id': `${ORIGIN}/#pamela` } } })) },
  };
  const site = { '@type': 'WebSite', '@id': `${ORIGIN}/#site`, url: ORIGIN, name: BRAND, inLanguage: 'en-US', publisher: { '@id': `${ORIGIN}/#org` } };
  const graph = [person, org, site];

  // Breadcrumbs for every inner page.
  if (path !== '/') {
    const parts = path.split('/').filter(Boolean);
    const items = [{ name: 'Home', url: `${ORIGIN}/` }];
    let acc = '';
    parts.forEach((p, i) => {
      acc += `/${p}`;
      const name = i === parts.length - 1 ? (live.title || metaFor(acc)?.crumb || metaFor(acc)?.title?.split(' · ')[0] || p) : (PAGES[acc]?.crumb || p);
      items.push({ name, url: `${ORIGIN}${acc}` });
    });
    graph.push({ '@type': 'BreadcrumbList', itemListElement: items.map((x, i) => ({ '@type': 'ListItem', position: i + 1, name: x.name, item: x.url })) });
  }

  if (['/', '/contact', '/speaking'].includes(path)) {
    graph.push({ '@type': 'FAQPage', mainEntity: FAQS.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) });
  }
  if (path === '/books' || path === '/') {
    BOOKS.forEach((b) => graph.push({ '@type': 'Book', name: b.title, alternativeHeadline: b.subtitle, author: { '@id': `${ORIGIN}/#pamela` }, image: abs(b.cover), description: b.summary, url: `${ORIGIN}/books`, ...(b.buyUrl ? { offers: { '@type': 'Offer', url: b.buyUrl, availability: 'https://schema.org/InStock' } } : {}) }));
  }
  const svc = /^\/speaking\/([\w-]+)$/.exec(path);
  if (svc && SERVICE[svc[1]]) {
    const s = SERVICE[svc[1]];
    graph.push({ '@type': 'Service', name: s.name, description: s.body || s.summary, serviceType: s.name, provider: { '@id': `${ORIGIN}/#pamela` }, areaServed: 'Worldwide', url: `${ORIGIN}${path}` });
  }
  const evMatch = /^\/events\/([\w-]+)$/.exec(path);
  const evs = path === '/events' ? EVENTS : evMatch ? [live.event || EVENT[evMatch[1]]].filter(Boolean) : [];
  evs.filter((e) => e.date).forEach((e) => graph.push({
    '@type': 'Event', name: e.title, description: e.summary, image: abs(e.image), url: `${ORIGIN}/events/${e.slug}`,
    startDate: `${e.date}T09:00:00-04:00`, eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode', eventStatus: 'https://schema.org/EventScheduled',
    location: { '@type': 'Place', name: e.venue, address: { '@type': 'PostalAddress', addressLocality: String(e.city || '').split(',')[0], addressRegion: String(e.city || '').split(',')[1]?.trim() || '', addressCountry: 'US' } },
    organizer: { '@id': `${ORIGIN}/#org` }, performer: { '@id': `${ORIGIN}/#pamela` },
    ...(e.registerUrl ? { offers: { '@type': 'Offer', url: e.registerUrl, availability: 'https://schema.org/InStock' } } : {}),
  }));
  if (live.article) {
    const a = live.article;
    graph.push({ '@type': 'BlogPosting', headline: a.title, description: a.summary, image: abs(a.cover), datePublished: a.publishedAt, dateModified: a.updatedAt || a.publishedAt, author: { '@id': `${ORIGIN}/#pamela` }, publisher: { '@id': `${ORIGIN}/#org` }, mainEntityOfPage: `${ORIGIN}${path}` });
  }
  if (path === '/expressions') {
    graph.push({ '@type': 'EventSeries', name: 'Expressions Fireside Chat Series', description: SITE.expressions.text, organizer: { '@id': `${ORIGIN}/#org` }, image: abs(SITE.expressions.cover), url: `${ORIGIN}/expressions` });
  }
  return { '@context': 'https://schema.org', '@graph': graph };
}
