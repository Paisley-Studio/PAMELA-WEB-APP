// Built-in answer engine for the website assistant: no network, no DOM. Used by the Worker when the
// Claude API is not configured (or fails), and by the browser as an instant fallback when offline.
// answer(question) → { text, actions: [[label, href], …] }
import { SITE, SERVICES, EVENTS, BOOKS, FAQS, PROGRAMS, PARTNERS, PRESS } from '../config/defaults.js';

const norm = (s) => ` ${String(s || '').toLowerCase().replace(/[^a-z0-9@+ ]+/g, ' ').replace(/\s+/g, ' ')} `;
const has = (q, ...words) => words.some((w) => q.includes(` ${w}`));
const today = () => new Date().toISOString().slice(0, 10);
const nextEvent = () => EVENTS.filter((e) => e.date && e.date >= today()).sort((a, b) => a.date.localeCompare(b.date))[0];
const longDate = (d) => new Date(`${d}T12:00:00`).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });

const INTENTS = [
  { id: 'greet', test: (q) => /^ (hi|hello|hey|good (morning|afternoon|evening)|greetings|howdy)\b/.test(q) && q.trim().split(' ').length <= 4,
    reply: () => [`Hello and welcome! I'm the Fusion Force assistant. Ask me about ${SITE.person}'s keynotes and training, upcoming events, Expressions, her books, or how to book her.`, [['Book Pamela', '/contact'], ['Speaking topics', '/speaking']]] },
  { id: 'thanks', test: (q) => has(q, 'thank', 'thanks', 'appreciate'), reply: () => ['You\'re very welcome! Anything else I can help with?', []] },
  { id: 'fees', test: (q) => has(q, 'fee', 'fees', 'price', 'cost', 'rate', 'rates', 'charge', 'budget', 'how much'),
    reply: () => [`Fees depend on the format, length, location and audience, so each engagement is quoted personally. Share your event details through the booking form and ${SITE.person.split(' ')[0]} will reply within 24 hours with options that fit your budget.`, [['Request a quote', '/contact']]] },
  { id: 'availability', test: (q) => has(q, 'available', 'availability', 'free on', 'date', 'calendar', 'when can'),
    reply: () => ['Pamela\'s calendar fills quickly. Send your preferred date through the booking form and the team will confirm availability within 24 hours (Monday to Friday).', [['Check a date', '/contact']]] },
  { id: 'book', test: (q) => has(q, 'book', 'booking', 'hire', 'invite', 'engage', 'speak at', 'keynote for', 'request') && !has(q, 'books', 'scripting', 'faith', 'buy', 'read', 'copy', 'author', 'ebook', 'the book'),
    reply: () => [`Booking is simple: fill in the short booking form with your event, audience and preferred date. ${SITE.person.split(' ')[0]} reviews every request personally and replies within 24 hours. Tip: create a free client portal to follow your request and message the team.`, [['Book Pamela', '/contact'], ['Create a client portal', '/register']]] },
  { id: 'portal', test: (q) => has(q, 'portal', 'account', 'login', 'log in', 'sign in', 'signin', 'register', 'password', 'track'),
    reply: () => ['The client portal lets you follow your booking requests from received to booked, message the team privately and download materials they share. Create one in a minute, or sign in if you already have one.', [['Create a portal', '/register'], ['Sign in', '/signin']]] },
  { id: 'virtual', test: (q) => has(q, 'virtual', 'online', 'zoom', 'remote', 'teams', 'hybrid'),
    reply: () => ['Yes. Every keynote, workshop and training is available virtually, in person or hybrid, so you can choose what suits your audience.', [['Book a virtual session', '/contact?type=keynote']]] },
  { id: 'travel', test: (q) => has(q, 'travel', 'international', 'abroad', 'country', 'countries', 'africa', 'caribbean', 'europe', 'dubai', 'where do'),
    reply: () => [`${SITE.person.split(' ')[0]} serves clients globally and has spoken across North America, Africa, Europe and the Caribbean, with engagements as far as Dubai.`, [['Book Pamela', '/contact']]] },
  { id: 'expressions', test: (q) => has(q, 'expressions', 'fireside', 'club', 'honourher', 'honorher', 'women', 'brunch', 'luncheon', 'sponsor'),
    reply: () => [`**Expressions** is Pamela's fireside chat series: ${SITE.expressions.subtitle.toLowerCase()} The **HonourHer Expressions Club** is a women-only circle that gathers over brunches and luncheons to share stories and build lasting bonds. Sponsors and partners are always welcome.`, [['Discover Expressions', '/expressions'], ['Join or sponsor', '/contact?type=other&topic=expressions']]] },
  { id: 'symposium', test: (q) => has(q, 'symposium', 'own the room', 'event', 'events', 'bethlehem', 'conference', 'upcoming', 'ticket', 'register'),
    reply: () => {
      const n = nextEvent();
      const own = EVENTS[0];
      const pastOwn = own.date && own.date < today();
      return [n ? `The next event is **${n.title}** on ${longDate(n.date)} at ${n.venue}, ${n.city}. ${n.summary}` : `**${own.title}** ${pastOwn ? 'took place' : 'takes place'} on ${longDate(own.date)} at ${own.venue}, ${own.city}: ${own.summary} New dates are announced to newsletter subscribers first.`, [['All events', '/events'], ['Get event news', '/newsletter']]];
    } },
  { id: 'books', test: (q) => has(q, 'book', 'books', 'scripting', 'faith', 'author', 'read', 'buy', 'purchase', 'copy') && !has(q, 'booking', 'book pamela', 'book her'),
    reply: () => { const b = BOOKS[0]; return [`**${b.title}: ${b.subtitle}** by ${b.author}. ${b.summary} It includes an interactive workbook and a 6-week journey plan.`, [['Get your copy', b.buyUrl || '/books'], ['About the book', '/books']]]; } },
  { id: 'ebook', test: (q) => has(q, 'ebook', 'e book', 'free', 'download', 'newsletter', 'subscribe', 'lead with a heart', 'pdf'),
    reply: () => [`Subscribe to the monthly newsletter and you'll get the free eBook **"${SITE.ebook.title}: ${SITE.ebook.subtitle}"** straight away, plus leadership strategies, event announcements and success stories.`, [['Get the free eBook', '/newsletter']]] },
  { id: 'programs', test: (q) => has(q, 'program', 'programme', 'programs', 'programmes', 'bootcamp', 'coaching', 'ai ', 'emotional intelligence', 'teams'),
    reply: () => [`Pamela's signature programmes include: ${PROGRAMS.map((p) => `**${p.name}**`).join(', ')}. Each can be tailored to your organisation.`, [['Enquire', '/contact?type=training']]] },
  { id: 'keynote', test: (q) => has(q, 'keynote', 'speaker', 'speaking', 'speech', 'talk', 'topic', 'topics'),
    reply: () => { const s = SERVICES[0]; return [`${s.summary} Popular topics: ${s.topics.slice(0, 5).join(', ')}. Every keynote is tailored to your theme and audience.`, [['Keynote speaking', `/speaking/${s.slug}`], ['Book a keynote', '/contact?type=keynote']]]; } },
  { id: 'training', test: (q) => has(q, 'training', 'train', 'workshop', 'workshops', 'team', 'staff', 'corporate', 'leadership development', 'customer service'),
    reply: () => [`Pamela delivers interactive corporate training and workshops on ${SERVICES[1].topics.slice(0, 4).join(', ').toLowerCase()} and more, designed around real scenarios from your organisation.`, [['Corporate training', `/speaking/${SERVICES[1].slug}`], ['Workshops', `/speaking/${SERVICES[3].slug}`]]] },
  { id: 'sales', test: (q) => has(q, 'hospitality', 'hotel', 'sales', 'marketing', 'tourism', 'travel industry'),
    reply: () => [SERVICES[2].summary + ' Pamela brings more than 15 years of hospitality sales and marketing leadership across the Caribbean, Asia and North America.', [['Sales & marketing support', `/speaking/${SERVICES[2].slug}`]]] },
  { id: 'media', test: (q) => has(q, 'media', 'press', 'tv', 'television', 'radio', 'podcast', 'interview', 'featured', 'journalist'),
    reply: () => [`Pamela has been featured on ${PRESS.map((p) => p.outlet).join(', ')}. For interviews or expert commentary, use the booking form and choose "Media interview".`, [['Media & press', '/media'], ['Request an interview', '/contact?type=media']]] },
  { id: 'clients', test: (q) => has(q, 'client', 'clients', 'worked with', 'testimonial', 'testimonials', 'review', 'reviews', 'partner', 'partners'),
    reply: () => [`Pamela has worked with organisations such as ${PARTNERS.filter((p) => p.kind === 'client').slice(0, 5).map((p) => p.name).join(', ')}. Event organisers describe her sessions as igniting "courage, clarity and connection".`, [['Testimonials', '/testimonials']]] },
  { id: 'education', test: (q) => has(q, 'education', 'degree', 'qualification', 'qualifications', 'university', 'studied', 'credentials', 'certified'),
    reply: () => ['Pamela holds an MS from the University of Salford (UK), a diploma in Counselling and Psychology, a diploma in Communication for Journalism from Penn State, and a certificate from Cornell University.', [['About Pamela', '/about']]] },
  { id: 'about', test: (q) => has(q, 'who', 'about', 'pamela', 'bio', 'background', 'experience', 'founder', 'fusion force'),
    reply: () => [`${SITE.about.intro} With more than 15 years in hospitality leadership, she is known as ${SITE.title}: helping leaders own their presence, voice and identity with heart.`, [['Her story', '/about']]] },
  { id: 'contact', test: (q) => has(q, 'contact', 'email', 'phone', 'call', 'number', 'address', 'reach', 'mail', 'located', 'location', 'office'),
    reply: () => [`You can reach the team at **${SITE.email}**${SITE.phone ? ` or **${SITE.phone}**` : ''} (${SITE.workingDays}). Mailing address: ${SITE.address}. Replies come within 24 hours.`, [['Contact page', '/contact'], ['Email us', `mailto:${SITE.email}`]]] },
];

export function answer(question) {
  const q = norm(question);
  const faq = FAQS.find((f) => { const words = norm(f.q).split(' ').filter((w) => w.length > 4); return words.filter((w) => q.includes(` ${w} `)).length >= 2; });
  const intent = INTENTS.find((i) => i.test(q));
  if (intent) { const [text, actions] = intent.reply(); return { text, actions, intent: intent.id }; }
  if (faq) return { text: faq.a, actions: [['Book Pamela', '/contact']], intent: 'faq' };
  return {
    text: 'Great question. I may not have the full answer here, but the team will. Send it through the contact form or email and you\'ll hear back within 24 hours. Meanwhile, I can tell you about Pamela\'s speaking, events, Expressions, books or booking.',
    actions: [['Ask the team', '/contact'], ['Speaking topics', '/speaking']],
    intent: 'fallback',
  };
}

export const SUGGESTIONS = ['How do I book Pamela?', 'What topics does she speak on?', 'Tell me about Expressions', 'Upcoming events', 'Can she speak virtually?', 'Get the free eBook'];
