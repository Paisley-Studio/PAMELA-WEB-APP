// /admin/videos: paste a YouTube link, the website does the rest.
import { html } from '../core/dom.js';
import { icon, badge } from '../components/ui.js';
import { crudPage, showField } from './crud.js';
import { api } from '../services/api.js';
import * as db from '../services/db.js';
import { VIDEOS } from '../config/defaults.js';
import { youtubeId } from '../config/youtube.js';
import { posterOf, newestFirst } from '../site/video.js';
import { fmtDate } from '../core/format.js';

export default async function videos({ el }) {
  // The first video is already on the website; store it so adding another keeps it.
  try {
    if (!(await db.list('videos', { limit: 1 })).length) {
      for (const v of VIDEOS) await db.save('videos', v.youtubeId, { active: true, ...v }, `Imported video: ${v.title}`);
    }
  } catch (e) { console.warn('videos seed', e); }

  return crudPage(el, {
    collection: 'videos', title: 'Videos', icon: 'video', noun: 'video', publicHref: '/media#watch', size: '',
    lede: 'Paste a YouTube link. The newest video plays first on the website, muted until the visitor taps for sound.',
    sort: newestFirst, searchText: (r) => `${r.title} ${r.description || ''}`,
    columns: [
      { label: 'Video', render: (r) => html`<div class="row"><img src="${posterOf(r)}" alt="" style="width:44px;height:56px;object-fit:cover;border-radius:8px"><div><b>${r.title}</b><div class="tiny muted">${r.portrait ? 'Vertical' : 'Landscape'} · added ${fmtDate(r.addedAt)}</div></div></div>` },
      { label: 'Plays first', render: (r) => (r.featured ? badge('Pinned', 'ok') : '-') },
    ],
    defaults: { active: true },
    fields: () => [
      { name: 'url', label: 'YouTube link', required: true, placeholder: 'https://www.youtube.com/shorts/…', validate: (v) => (youtubeId(v) ? '' : 'Paste a YouTube video link.') },
      { name: 'title', label: 'Title (leave empty to use the YouTube title)', maxlength: 140 },
      { name: 'description', label: 'Short description (optional)', type: 'textarea', rows: 3, maxlength: 300 },
      { name: 'featured', label: 'Pin: always play this one first', type: 'checkbox', span: 6 }, showField,
    ],
    idFor: (v) => youtubeId(v.url),
    toDoc: async (v, row) => {
      const same = row && youtubeId(v.url) === row.youtubeId;
      const info = same && v.title ? { id: row.youtubeId, portrait: row.portrait, title: v.title } : await api.post('/videos/lookup', { url: v.url });
      return { url: v.url, youtubeId: info.id, portrait: info.portrait, title: v.title || info.title, description: v.description || '', featured: v.featured, active: v.active, addedAt: row?.addedAt || new Date().toISOString() };
    },
  });
}
