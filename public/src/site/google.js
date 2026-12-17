// "Continue with Google" for clients (/signin and /register). One button both creates the account and
// signs in: people with a portal go to it, new people finish a short profile step at /register.
// Never shown on the team sign-in: team access is email + password only.
import { html, raw, $, busy, mount } from '../core/dom.js';
import { alert } from '../components/ui.js';
import { signInWithGoogle, authMessage } from '../services/auth.js';
import { isClient } from '../core/session.js';

const LOGO = raw('<svg class="g-logo" viewBox="0 0 48 48" width="20" height="20" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.6-.4-3.9z"/><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.6-.4-3.9z"/></svg>');

export const googleBlock = (label = 'Continue with Google') => html`
  <div class="g-block">
    <button type="button" class="btn btn-lg btn-block btn-google" data-google>${LOGO}<span>${label}</span></button>
    <div class="or-line"><span>or use your email</span></div>
  </div>`;

/** Wires the button. `done` receives the destination path once signed in. */
export function bindGoogle(root, note, done) {
  const b = $('[data-google]', root);
  b?.addEventListener('click', () => busy(b, async () => {
    try {
      await signInWithGoogle();
      done(isClient() ? '' : '/register?step=profile');
    } catch (err) {
      if (/popup-closed-by-user|cancelled-popup-request/.test(err.code || '')) return;
      mount(note, alert(authMessage(err), 'bad', 'circle-x'));
    }
  }));
}
