// /privacy and /terms: plain-language policies for the website and the client portal.
import { html } from '../core/dom.js';
import { sitePage, pageHero } from './layout.js';
import { TERMS_VERSION } from '../config/legal.js';
import { fmtDate } from '../core/format.js';

const PRIVACY = (s) => [
  ['Who we are', `${s.name} ("Fusion Force", "we") runs this website for ${s.person}. Contact: ${s.email}, ${s.address}.`],
  ['What we collect', 'Booking requests (name, email, organisation, phone and event details), newsletter sign-ups (email and first name), client-portal accounts (name, email, organisation, phone) and the messages you send us. When you agree to our Terms & Conditions we record the date and version. We also count page views anonymously: no cookies for counting, and IP addresses are never stored. Google Analytics (through Firebase) may set analytics cookies on public pages. Videos on the site are played by YouTube (privacy-enhanced mode), which receives your connection details when a video loads.'],
  ['Why we use it', 'To reply to your request, plan and deliver engagements, send the newsletter you asked for and run the client portal. We never sell your data.'],
  ['Where it is stored', 'In Google Firebase (authentication and database) and Cloudflare (website, files and API), both with strong security controls. Access is limited to the Fusion Force team.'],
  ['How long we keep it', 'Booking requests and portal records for as long as we work together and up to 3 years after; newsletter data until you unsubscribe.'],
  ['Your rights', `You can ask to see, correct or delete your data at any time by emailing ${s.email}. Every newsletter lets you unsubscribe.`],
];
const TERMS = (s) => [
  ['Agreeing to these terms', `These terms apply between you and ${s.name} ("Fusion Force", "we") when you send a booking request, create a client portal or join the newsletter. You agree to them by ticking the box on the form. We keep a record that you agreed, with the date and the version of these terms.`],
  ['Using this website', 'The content on this website is provided for information. Please do not copy it, or Pamela\'s photographs and materials, without permission.'],
  ['Booking requests', 'Sending a request does not confirm a booking. Engagements are confirmed in writing with agreed fees, dates and deliverables.'],
  ['Client portal', 'Keep your password private. You are responsible for activity on your account. We may suspend accounts that are misused.'],
  ['Purchases', 'Books bought through third-party checkouts (for example Stripe) are subject to that provider\'s terms.'],
  ['Changes to these terms', 'We may update these terms. The date at the top of this page shows the current version, and the version you agreed to stays on your record.'],
  ['Contact', `Questions about these terms: ${s.email}.`],
];

export default async function legal({ el, path }) {
  const terms = path === '/terms';
  const page = await sitePage(el, path, (c) => html`
    ${pageHero({ person: false, eyebrow: 'Legal', title: terms ? 'Terms & Conditions' : 'Privacy Policy', text: `Last updated ${fmtDate(TERMS_VERSION)}.`, crumbs: [[null, terms ? 'Terms & Conditions' : 'Privacy']] })}
    <section class="site-sec" style="padding-top:10px"><article class="article prose">
      ${(terms ? TERMS : PRIVACY)(c.site).map(([h, p]) => html`<h3>${h}</h3><p>${p}</p>`)}
    </article></section>`);
  return page.cleanup;
}
