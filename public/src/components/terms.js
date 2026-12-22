// Terms & Conditions: the required checkbox on public forms, and how the admin shows who agreed.
// The Worker refuses submissions without it and stores { accepted, version, at } (worker/src/lib/util.js).
import { html } from '../core/dom.js';
import { badge } from './ui.js';
import { fmtDateTime } from '../core/format.js';

export const termsLabel = html`I have read and agree to the <a href="/terms" target="_blank" rel="noopener">Terms & Conditions</a> and <a href="/privacy" target="_blank" rel="noopener">Privacy Policy</a>.`;
export const termsField = { name: 'terms', label: termsLabel, type: 'checkbox', required: true };

export const termsBadge = (t) => (t?.accepted ? badge('Agreed', 'ok') : badge('Not recorded', 'warn'));
export const termsText = (t) => (t?.accepted ? `Agreed on ${fmtDateTime(t.at)} (version ${t.version})` : 'Not recorded (sent before the checkbox was added)');
