// Media library picker: choose a file already in the R2 bucket, or upload a new one.
// kind 'image' (JPG, PNG, WebP, GIF, AVIF) or 'pdf' (newsletters, eBooks).
import { html, mount, $ } from '../core/dom.js';
import { icon, empty } from './ui.js';
import { openModal } from './modal.js';
import { toast, toastError } from './toast.js';
import * as db from '../services/db.js';
import { api } from '../services/api.js';

const KINDS = {
  image: { re: /^image\/(jpeg|png|webp|gif|avif)$/, accept: 'image/*', max: 8, label: 'a JPG, PNG, WebP, GIF or AVIF image' },
  pdf: { re: /^application\/pdf$/, accept: 'application/pdf', max: 25, label: 'a PDF document' },
  video: { re: /^video\/mp4$/, accept: 'video/mp4', max: 95, label: 'an MP4 video' },
  any: { re: /^(image\/(jpeg|png|webp|gif|avif)|application\/pdf|video\/mp4)$/, accept: 'image/*,application/pdf,video/mp4', max: 95, label: 'an image, a PDF or an MP4 video' },
};
const maxFor = (type) => (type === 'application/pdf' ? 25 : type === 'video/mp4' ? 95 : 8);

export async function uploadFiles(files, kind = 'any') {
  const k = KINDS[kind];
  const out = [];
  for (const file of files) {
    if (!k.re.test(file.type)) { toast(`${file.name}: use ${k.label}.`, 'bad'); continue; }
    const max = maxFor(file.type);
    if (file.size > max * 1048576) { toast(`${file.name} is larger than ${max} MB.`, 'bad'); continue; }
    try { out.push(await api.upload('/admin/media', file)); } catch (e) { toastError(e); }
  }
  return out;
}

export function pickFile(kind = 'image') {
  const k = KINDS[kind];
  const m = openModal({
    title: kind === 'pdf' ? 'Choose a PDF' : kind === 'video' ? 'Choose a video' : 'Choose an image', size: 'lg',
    body: html`
      <div class="row between mb"><span class="muted small">Files are stored in the Fusion Force media bucket (Cloudflare R2).</span>
        <label class="btn btn-primary">${icon('upload')}Upload<input type="file" accept="${k.accept}" multiple hidden data-upload></label></div>
      <div data-grid><div class="loading"><div class="spinner"></div></div></div>`,
  });
  const grid = $('[data-grid]', m.el);
  const load = async () => {
    const items = (await db.list('media', { orderBy: ['createdAt', 'desc'], limit: 200 }).catch(() => [])).filter((it) => k.re.test(it.type));
    mount(grid, items.length ? html`<div class="media-grid">${items.map((it) => html`
      <button type="button" class="media-item media-pick" data-url="${it.url}"><span class="thumb">${it.type === 'application/pdf' ? icon('file-text') : it.type === 'video/mp4' ? icon('video') : html`<img src="${it.url}" alt="${it.alt || ''}" loading="lazy">`}</span><span class="meta"><span class="truncate">${it.name}</span></span></button>`)}</div>`
      : empty({ icon: kind === 'pdf' ? 'file-text' : 'image', title: 'Nothing here yet', text: 'Upload your first file.' }));
  };
  load();
  m.el.addEventListener('click', (e) => { const b = e.target.closest('[data-url]'); if (b) m.close(b.dataset.url); });
  $('[data-upload]', m.el).addEventListener('change', async (e) => {
    const files = [...e.target.files];
    e.target.value = '';
    mount(grid, html`<div class="loading"><div class="spinner"></div></div>`);
    const done = await uploadFiles(files, kind);
    if (done.length === 1) { m.close(done[0].url); return; }
    load();
  });
  return m.closed;
}

export const pickImage = () => pickFile('image');
