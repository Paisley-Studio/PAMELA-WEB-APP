// The designed email for a /keypole enquiry. Email apps ignore stylesheets, flexbox and web fonts, so
// this is tables with inline styles and no images. Everything typed by the visitor is escaped.
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const FONT = "font-family:Quicksand,'Trebuchet MS','Segoe UI',Arial,sans-serif;";
const NAVY = '#0A1A44'; const BLUE = '#053E91'; const GOLD = '#C9A86A'; const SOFT = '#E2C995'; const INK = '#181D38'; const MUTED = '#5B6485';

const row = (label, value) => `<tr><td style="${FONT}padding:13px 0;border-bottom:1px solid #E2E8F5;color:${MUTED};font-size:13px;width:120px;vertical-align:top">${label}</td><td style="${FONT}padding:13px 0;border-bottom:1px solid #E2E8F5;color:${INK};font-size:15px;font-weight:bold;word-break:break-word">${value}</td></tr>`;
const chip = (t) => `<span style="${FONT}display:inline-block;margin:0 6px 8px 0;padding:7px 15px;border-radius:99px;background-color:${BLUE};color:#FFFFFF;font-size:13px;font-weight:bold">${esc(t)}</span>`;
const button = (href, label, bg, fg) => `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="display:inline-table;margin:0 8px 10px 0"><tr><td bgcolor="${bg}" style="border-radius:99px;background-color:${bg}"><a href="${esc(href)}" style="${FONT}display:inline-block;padding:14px 26px;color:${fg};font-size:15px;font-weight:bold;text-decoration:none">${label}</a></td></tr></table>`;

export function leadHtml(lead) {
  const first = lead.name.split(' ')[0];
  const reply = `mailto:${lead.email}?subject=${encodeURIComponent('Your project with Keypole Technologies')}&body=${encodeURIComponent(`Hi ${first},\n\nThank you for getting in touch with Keypole Technologies.\n\n`)}`;
  const digits = lead.phone.replace(/\D/g, '');
  // WhatsApp links need the country code, so the button appears only for numbers written with a +.
  const chat = lead.phone.trim().startsWith('+') && digits.length >= 8 ? `https://wa.me/${digits}` : '';
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>New project enquiry</title></head>
<body style="margin:0;padding:0;background-color:#E3EAF8">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">${esc(lead.needs.join(', ') || lead.about.slice(0, 90) || 'Someone wants to start a project with you.')}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#E3EAF8"><tr><td align="center" style="padding:28px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;border-radius:24px;overflow:hidden;background-color:#FFFFFF">
  <tr><td bgcolor="${NAVY}" style="padding:26px 30px 34px;background-color:${NAVY}">
    <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
      <td width="40" height="40" align="center" bgcolor="${GOLD}" style="${FONT}border-radius:12px 12px 12px 3px;background-color:${GOLD};color:${NAVY};font-size:19px;font-weight:bold">K</td>
      <td style="${FONT}padding-left:12px;color:#FFFFFF;font-size:17px;font-weight:bold">Keypole Technologies</td>
    </tr></table>
    <h1 style="${FONT}margin:30px 0 8px;color:#FFFFFF;font-size:30px;line-height:1.2;font-weight:bold">${esc(first)} wants to <span style="color:${SOFT}">build something.</span></h1>
    <p style="${FONT}margin:0;color:#C4D0EE;font-size:15px;line-height:1.6">A new enquiry just came in from your website.</p>
  </td></tr>
  <tr><td height="6" bgcolor="${GOLD}" style="height:6px;line-height:6px;font-size:0;background-color:${GOLD}">&nbsp;</td></tr>
  <tr><td style="padding:28px 30px 8px">
    ${lead.needs.length ? `<p style="${FONT}margin:0 0 12px;color:${INK};font-size:16px;font-weight:bold">What they need</p>${lead.needs.map(chip).join('')}` : ''}
    ${lead.about ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:14px 0 10px"><tr><td width="5" bgcolor="${GOLD}" style="background-color:${GOLD}"></td><td bgcolor="#EEF3FB" style="${FONT}padding:18px 20px;background-color:#EEF3FB;color:${INK};font-size:16px;line-height:1.65;word-break:break-word">${esc(lead.about).replace(/\r?\n/g, '<br>')}</td></tr></table>` : ''}
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
      ${row('Name', esc(lead.name))}
      ${row('Email', `<a href="mailto:${esc(lead.email)}" style="color:${BLUE};text-decoration:none">${esc(lead.email)}</a>`)}
      ${lead.phone ? row('Phone', digits ? `<a href="tel:${lead.phone.trim().startsWith('+') ? '+' : ''}${digits}" style="color:${BLUE};text-decoration:none">${esc(lead.phone)}</a>` : esc(lead.phone)) : ''}
      ${lead.who ? row('This is for', esc(lead.who)) : ''}
    </table>
  </td></tr>
  <tr><td style="padding:20px 30px 22px">${button(reply, `Reply to ${esc(first)}`, NAVY, '#FFFFFF')}${chat ? button(chat, 'Chat on WhatsApp', SOFT, NAVY) : ''}</td></tr>
  <tr><td bgcolor="#F3F6FC" style="${FONT}padding:18px 30px;background-color:#F3F6FC;color:${MUTED};font-size:13px;line-height:1.6">You can also press Reply in your email app: it goes straight to ${esc(first)}.<br>Sent from the enquiry form at pamela-fusionforce.com/keypole</td></tr>
</table></td></tr></table></body></html>`;
}
