// The video series: our own player around YouTube. The poster is on screen at once; the video starts
// muted behind it and fades in when it is really playing. Controls talk to the frame with postMessage,
// so no YouTube script is loaded.
import { html, raw, $, $$ } from '../core/dom.js';
import { icon } from '../components/ui.js';
import { safeUrl } from '../services/content.js';

const ORIGIN = 'https://www.youtube-nocookie.com';
// Posters shipped with the site, so the built-in video paints instantly.
const LOCAL = { 'M-OZAHjyLVk': '/assets/img/video-M-OZAHjyLVk.webp' };
export const posterOf = (v) => LOCAL[v.youtubeId] || `https://i.ytimg.com/vi/${v.youtubeId}/${v.portrait ? 'oar2' : 'maxresdefault'}.jpg`;
export const newestFirst = (a, b) => Number(!!b.featured) - Number(!!a.featured) || String(b.addedAt || '').localeCompare(String(a.addedAt || ''));

export const listVideos = (videos) => (videos || []).filter((v) => /^[\w-]{11}$/.test(v.youtubeId || '')).sort(newestFirst);
// What the player needs to know about a video, carried on anything that can be clicked to play it.
export const pickAttrs = (v) => html`data-vs-pick="${v.youtubeId}" data-portrait="${v.portrait ? '1' : ''}" data-title="${v.title}" data-desc="${v.description || ''}" aria-label="Play ${v.title}"`;

/** `gallery`: on /videos, where the full collection sits underneath. */
export function videoSection(videos, site, { tint = false, gallery = false } = {}) {
  const list = listVideos(videos);
  if (!list.length) return '';
  const first = list[0];
  const channel = safeUrl(site.socials?.youtube);
  return html`
    <section class="site-sec vs ${tint ? 'tint' : ''}" id="watch">
      <div class="vs-glow" aria-hidden="true"><i></i><i></i><i></i></div>
      <div class="site-wrap vs-grid ${first.portrait ? '' : 'wide'}" data-vs>
        <div class="vs-copy reveal-left">
          <span class="eyebrow eyebrow-gold">${icon('video')}The video series</span>
          <h2>Watch &amp; follow<br><span>my YouTube series</span></h2>
          <p class="vs-now"><small>Now playing</small><b data-vs-title>${first.title}</b><span data-vs-desc>${first.description || ''}</span></p>
          <div class="row row-wrap">
            ${channel ? html`<a class="pill pill-gold pill-shine" href="${channel}?sub_confirmation=1" target="_blank" rel="noopener">${icon('youtube')}Follow the series</a>` : ''}
            <a class="pill vs-ghost" href="/contact">${icon('calendar-heart')}Book Pamela</a>
          </div>
          ${!gallery && list.length > 1 ? html`<div class="vs-rail" role="list">${list.slice(0, 6).map((v, i) => html`
            <button class="vs-thumb ${i ? '' : 'on'}" ${pickAttrs(v)}>
              <img src="${posterOf(v)}" alt="" loading="lazy" data-fallback="${v.youtubeId}"><span>${icon('play')}</span><b>${v.title}</b>
            </button>`)}</div>` : ''}
          ${gallery ? '' : html`<a class="vs-all" href="/videos">View all videos<i aria-hidden="true"></i></a>`}
        </div>
        <div class="vs-stage">
          <div class="vs-player ${first.portrait ? 'portrait' : ''}" data-vs-player data-id="${first.youtubeId}">
            <div class="vs-frame" data-vs-frame></div>
            <img class="vs-poster" data-vs-poster data-fallback="${first.youtubeId}" src="${posterOf(first)}" alt="${first.title}" loading="lazy" decoding="async">
            <button class="vs-hit" data-vs-toggle aria-label="Play or pause"></button>
            <button class="vs-big" data-vs-toggle aria-label="Play">${icon('play')}</button>
            <button class="vs-sound" data-vs-mute>${raw(`<span class="vs-off">${icon('mic-off')}</span><span class="vs-on">${icon('mic')}</span>`)}<b>Tap for sound</b></button>
            <div class="vs-bar">
              <button data-vs-toggle aria-label="Play or pause"><span class="vs-i-play">${icon('play')}</span><span class="vs-i-pause">${icon('pause')}</span></button>
              <input type="range" min="0" max="1000" value="0" data-vs-seek aria-label="Seek">
              <time data-vs-time>0:00</time>
              <button data-vs-mute aria-label="Sound"><span class="vs-off">${icon('mic-off')}</span><span class="vs-on">${icon('mic')}</span></button>
              <button data-vs-full aria-label="Full screen">${icon('maximize')}</button>
            </div>
          </div>
        </div>
      </div>
    </section>`;
}

const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

/** Wires the player inside `root`. Returns a cleanup. */
export function bindVideo(root, reduced) {
  const grid = $('[data-vs]', root);
  if (!grid) return () => {};
  const box = $('[data-vs-player]', grid);
  const holder = $('[data-vs-frame]', box);
  const poster = $('[data-vs-poster]', box);
  const seek = $('[data-vs-seek]', box);
  // YouTube answers a missing large thumbnail with a 120px placeholder; use the standard one then.
  const fix = (img) => { const id = img.dataset.fallback; const swap = () => { delete img.dataset.fallback; img.src = `https://i.ytimg.com/vi/${id}/hqdefault.jpg`; }; const check = () => { if (img.naturalWidth <= 120) swap(); }; img.addEventListener('error', swap, { once: true }); if (img.complete && img.src) check(); else img.addEventListener('load', check, { once: true }); };
  $$('img[data-fallback]', root).forEach(fix);
  if (!document.fullscreenEnabled) $('[data-vs-full]', box).hidden = true; // iPhone

  let frame = null; let hello = 0; let visible = false; let wanted = !(reduced || navigator.connection?.saveData);
  const st = { playing: false, muted: true, time: 0, duration: 0 };
  const send = (msg) => frame?.contentWindow?.postMessage(JSON.stringify({ id: 'vs', channel: 'widget', ...msg }), ORIGIN);
  const cmd = (func, ...args) => send({ event: 'command', func, args });

  const paint = () => {
    box.classList.toggle('playing', st.playing);
    box.classList.toggle('muted', st.muted);
  };

  function load() {
    if (frame) return;
    const id = box.dataset.id;
    frame = document.createElement('iframe');
    frame.title = 'Video player';
    frame.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture';
    frame.tabIndex = -1;
    frame.src = `${ORIGIN}/embed/${id}?autoplay=${wanted ? 1 : 0}&mute=1&controls=0&playsinline=1&rel=0&disablekb=1&fs=0&iv_load_policy=3&enablejsapi=1&origin=${encodeURIComponent(location.origin)}`;
    // The player only reports once it has been greeted; keep greeting until it answers.
    frame.addEventListener('load', () => { let n = 0; clearInterval(hello); hello = setInterval(() => { send({ event: 'listening' }); if (++n > 240) clearInterval(hello); /* up to a minute on a slow line */ }, 250); });
    holder.replaceChildren(frame);
  }

  function onMessage(e) {
    if (e.origin !== ORIGIN || e.source !== frame?.contentWindow) return;
    let d; try { d = JSON.parse(e.data); } catch { return; }
    clearInterval(hello);
    const info = d.info || {};
    if (info.duration) st.duration = info.duration;
    if (info.currentTime !== undefined) st.time = info.currentTime;
    if (info.muted !== undefined) st.muted = info.muted;
    const state = d.event === 'onStateChange' ? d.info : info.playerState;
    if (state !== undefined) {
      st.playing = state === 1 || state === 3;
      if (state === 1) { box.classList.add('live'); if (!visible) cmd('pauseVideo'); }
      if (state === 0) { cmd('seekTo', 0, true); cmd('playVideo'); }
    }
    if (st.duration) {
      if (document.activeElement !== seek) seek.value = Math.round((st.time / st.duration) * 1000);
      seek.style.setProperty('--at', `${seek.value / 10}%`);
      $('[data-vs-time]', box).textContent = clock(st.time);
    }
    paint();
  }

  // If the browser refuses to start it from our button, hand the visitor the player itself.
  let rescue = 0; let nudge = 0;
  const play = () => {
    wanted = true; load(); cmd('playVideo'); st.playing = true; paint();
    clearTimeout(rescue);
    rescue = setTimeout(() => { if (!box.classList.contains('live')) box.classList.add('direct'); }, 2500);
  };
  const toggle = () => {
    if (st.playing && box.classList.contains('live')) { wanted = false; clearTimeout(nudge); cmd('pauseVideo'); st.playing = false; paint(); } else play();
  };
  const mute = () => {
    if (st.muted) { // turning sound on starts from the beginning, so nothing is missed
      cmd('unMute'); cmd('setVolume', 100); if (!box.classList.contains('heard')) cmd('seekTo', 0, true);
      box.classList.add('heard'); st.muted = false; play();
      // Some browsers pause a video the moment it is unmuted: ask once more.
      clearTimeout(nudge); nudge = setTimeout(() => { if (wanted && visible && !st.playing) play(); }, 900);
    } else { cmd('mute'); st.muted = true; paint(); }
  };

  const click = (e) => {
    if (e.target.closest('[data-vs-toggle]')) toggle();
    else if (e.target.closest('[data-vs-mute]')) mute();
    else if (e.target.closest('[data-vs-full]')) (document.fullscreenElement ? document.exitFullscreen() : box.requestFullscreen()).catch?.(() => {});
    const pick = e.target.closest('[data-vs-pick]');
    if (!pick) return;
    const { vsPick: id, portrait, title, desc } = pick.dataset;
    $$('[data-vs-pick]', root).forEach((b) => b.classList.toggle('on', b.dataset.vsPick === id));
    $('[data-vs-title]', grid).textContent = title;
    $('[data-vs-desc]', grid).textContent = desc;
    box.dataset.id = id;
    box.classList.toggle('portrait', Boolean(portrait));
    grid.classList.toggle('wide', !portrait);
    box.classList.remove('live', 'direct');
    poster.dataset.fallback = id;
    poster.src = posterOf({ youtubeId: id, portrait: Boolean(portrait) });
    fix(poster);
    wanted = true; st.time = 0; st.duration = 0; seek.value = 0;
    if (frame) cmd('loadVideoById', id); else load();
    if (innerWidth < 900 || !grid.contains(pick)) box.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };
  root.addEventListener('click', click);
  seek.addEventListener('input', () => { seek.style.setProperty('--at', `${seek.value / 10}%`); if (st.duration) cmd('seekTo', (seek.value / 1000) * st.duration, true); });
  window.addEventListener('message', onMessage);

  // Fetch the player well before it is scrolled to; pause it whenever it is off screen.
  const near = new IntersectionObserver(([e]) => { if (e.isIntersecting && wanted) { load(); near.disconnect(); } }, { rootMargin: '900px 0px' });
  const seen = new IntersectionObserver(([e]) => {
    visible = e.intersectionRatio >= 0.35;
    if (!frame || !wanted) return;
    cmd(visible ? 'playVideo' : 'pauseVideo');
  }, { threshold: [0, 0.35] });
  near.observe(box); seen.observe(box);
  paint();

  return () => { root.removeEventListener('click', click); near.disconnect(); seen.disconnect(); clearInterval(hello); clearTimeout(rescue); clearTimeout(nudge); window.removeEventListener('message', onMessage); };
}
