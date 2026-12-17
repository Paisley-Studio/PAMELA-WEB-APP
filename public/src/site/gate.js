// Two-panel layout for team sign-in and setup (Topview's gate screens).
import { html } from '../core/dom.js';
import { icon } from '../components/ui.js';
import { themeIcon } from '../core/theme.js';

export const gate = ({ headline, copy, points = [], title, lede, body }) => html`
  <div class="gate">
    <div class="gate-art">
      <a class="wordmark" href="/"><img src="/assets/brand/mark-light.svg" alt="Fusion Force logo" width="40" height="40"><div><strong>Fusion Force</strong><span>Pamela Robinson</span></div></a>
      <div class="gate-copy">
        <h2>${headline}</h2><p>${copy}</p>
        ${points.length ? html`<div class="gate-points">${points.map(([ic, t]) => html`<div>${icon(ic)}<span>${t}</span></div>`)}</div>` : ''}
      </div>
      <a href="/" class="row back">${icon('arrow-left')}Back to the website</a>
    </div>
    <div class="gate-form"><button class="icon-btn gate-theme" data-theme-toggle aria-label="Switch theme" title="Switch theme">${icon(themeIcon())}</button><div>
      <h1>${title}</h1><p class="lede">${lede}</p>
      ${body}
    </div></div>
  </div>`;
