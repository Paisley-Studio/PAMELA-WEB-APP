// Project enquiries from /keypole, emailed to Keypole Technologies through Resend.
// Secrets: KEYPOLE_EMAIL (the inbox, never sent to the browser) and RESEND_API_KEY.
// Every enquiry is saved first (keypole_leads, closed to browsers by firestore.rules), so none is lost.
import { HttpError } from '../lib/http.js';
import { newId } from '../lib/firestore.js';
import { text, required, isEmail } from '../lib/util.js';
import { leadHtml } from '../lib/lead-email.js';

const line = (v, max) => text(v, max).replace(/\s+/g, ' ');

async function send(env, lead) {
  const body = JSON.stringify({
    from: env.KEYPOLE_FROM || 'Keypole website <onboarding@resend.dev>',
    to: [env.KEYPOLE_EMAIL],
    reply_to: lead.email,
    subject: `New project enquiry from ${lead.name}`,
    html: leadHtml(lead),
    text: [ // for email apps that do not show designed emails
      `Name: ${lead.name}`, `Email: ${lead.email}`, `Phone / WhatsApp: ${lead.phone || '-'}`,
      `Needs: ${lead.needs.join(', ') || '-'}`, `For: ${lead.who || '-'}`, '', lead.about || '(no message)', '',
      'Reply to this email to answer them directly.',
    ].join('\n'),
  });
  for (let i = 0; i < 2; i++) {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST', body,
      headers: { authorization: `Bearer ${env.RESEND_API_KEY}`, 'content-type': 'application/json', 'idempotency-key': lead.id },
    }).catch(() => null);
    if (res?.ok) return true;
    console.error('lead email', res?.status, res ? (await res.text()).slice(0, 200) : 'no answer');
  }
  return false;
}

export default function register(add) {
  add('POST', '/leads', async ({ env, db, body }) => {
    if (body.website) return { ok: true }; // honeypot: bots get a polite no-op
    required(body, ['name', 'email'], { name: 'your name', email: 'your email' });
    if (!isEmail(body.email)) throw new HttpError(400, 'Enter a valid email address.');
    if (!env.KEYPOLE_EMAIL || !env.RESEND_API_KEY) throw new HttpError(503, 'This form is not switched on yet. Please try again soon.');
    const lead = {
      name: line(body.name, 80), email: text(body.email, 120).toLowerCase(), phone: line(body.phone, 30), who: line(body.who, 40),
      needs: (Array.isArray(body.needs) ? body.needs : []).slice(0, 10).map((n) => line(n, 40)).filter(Boolean), about: text(body.about, 600),
    };
    const id = newId();
    await db.commit([db.write.create(`keypole_leads/${id}`, { ...lead, emailed: false, createdAt: new Date() })]);
    if (!await send(env, { ...lead, id })) throw new HttpError(502, 'Your message could not be sent just now. Please try again in a moment.');
    await db.commit([db.write.merge(`keypole_leads/${id}`, { emailed: true })]).catch((e) => console.error('lead flag', e));
    return { ok: true };
  }, { public: true });
}
