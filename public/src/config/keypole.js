// Keypole Technologies (the /keypole page). The email address that receives enquiries is NOT here: it
// is the KEYPOLE_EMAIL secret on Cloudflare, so visitors can never see it (worker/src/routes/leads.js).
export const KEYPOLE = {
  name: 'Keypole Technologies',
  // Full international number, digits only (country code first, no + or leading 0). While it is empty
  // the WhatsApp buttons stay hidden, so nobody is ever sent to a wrong number.
  whatsapp: '',
};
