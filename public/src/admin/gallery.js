// /admin/gallery: photos for "Moments of Impact" and the Expressions album (home and /media).
import { html } from '../core/dom.js';
import { crudPage, thumb, showField, orderField } from './crud.js';
import { GALLERY } from '../config/defaults.js';

const ALBUMS = [['moments', 'Moments of impact'], ['expressions', 'Expressions fireside chats'], ['events', 'Events'], ['press', 'Media & press']];

export default async function gallery({ el }) {
  return crudPage(el, {
    collection: 'gallery', title: 'Gallery', icon: 'images', noun: 'photo', publicHref: '/media#gallery', seed: GALLERY, size: '',
    lede: 'The first six "Moments of impact" photos appear on the home page; everything appears on /media with album filters. Resize large camera photos to about 2000px wide before uploading (8 MB limit).',
    searchText: (r) => `${r.title} ${r.caption} ${r.album}`,
    columns: [
      { label: 'Photo', render: (r) => html`<div class="row">${thumb(r.image)}<div><b>${r.title}</b><div class="tiny muted">${r.caption || ''}</div></div></div>` },
      { label: 'Album', render: (r) => (ALBUMS.find(([k]) => k === r.album) || [, r.album || 'moments'])[1] },
      { label: 'Order', render: (r) => r.order ?? '-' },
    ],
    defaults: { active: true, album: 'moments', order: 10 },
    fields: () => [
      { name: 'image', label: 'Photo', type: 'image', required: true },
      { name: 'title', label: 'Title', required: true, span: 6 }, { name: 'album', label: 'Album', type: 'select', options: ALBUMS, required: true, span: 6 },
      { name: 'caption', label: 'Caption (optional)', maxlength: 160 },
      showField, orderField,
    ],
    toDoc: (v) => ({ image: v.image, title: v.title, album: v.album, caption: v.caption || '', active: v.active, order: Number(v.order ?? 10) }),
  });
}
