// /admin/media: images and PDFs in the Cloudflare R2 bucket (photos, covers, newsletters, eBooks).
import { html, mount, $ } from '../core/dom.js';
import { icon, empty, pageHead } from '../components/ui.js';
import { confirmDialog } from '../components/modal.js';
import { toast, toastError } from '../components/toast.js';
import * as db from '../services/db.js';
import { api } from '../services/api.js';
import { isAdmin } from '../core/session.js';
import { fmtDate } from '../core/format.js';
import { uploadFiles } from '../components/media-picker.js';

export default async function media({ el }) {
  const root = el.appendChild(document.createElement('div'));
  mount(root, html`
    ${pageHead({ title: 'Media library', icon: 'image', lede: 'Files are stored in the Fusion Force R2 bucket and served from /api/files/… with long-term caching. Images up to 8 MB (JPG, PNG, WebP, GIF, AVIF); PDFs up to 25 MB; MP4 videos up to 95 MB.',
      actions: html`<label class="btn btn-primary">${icon('upload')}Upload files<input type="file" accept="image/*,application/pdf,video/mp4" multiple hidden data-upload></label>` })}
    <div class="card"><div class="card-body" data-grid><div class="loading"><div class="spinner"></div></div></div></div>`);
  const grid = $('[data-grid]', root);
  const fmtSize = (n) => (n > 1048576 ? `${(n / 1048576).toFixed(1)} MB` : `${Math.round(n / 1024)} KB`);

  root.addEventListener('click', async (e) => {
    const copy = e.target.closest('[data-copy]');
    if (copy) { try { await navigator.clipboard.writeText(location.origin + copy.dataset.copy); toast('Link copied.'); } catch { toast(copy.dataset.copy, 'info'); } }
    const del = e.target.closest('[data-del]');
    if (del && await confirmDialog({ title: 'Delete this file?', text: 'Any page still using it will show a broken image or link.', confirmLabel: 'Delete', danger: true })) {
      try { await api.del(`/admin/media/${del.dataset.del}`); toast('File deleted.'); } catch (err) { toastError(err); }
    }
  });
  $('[data-upload]', root).addEventListener('change', async (e) => {
    const files = [...e.target.files];
    e.target.value = '';
    const done = await uploadFiles(files, 'any');
    if (done.length) toast(`${done.length} file${done.length === 1 ? '' : 's'} uploaded.`);
  });
  return db.watch('media', { orderBy: ['createdAt', 'desc'], limit: 400 }, (items) => {
    mount(grid, items.length ? html`<div class="media-grid">${items.map((it) => html`
      <div class="media-item"><a class="thumb" href="${it.url}" target="_blank" rel="noopener">${it.type === 'application/pdf' ? icon('file-text') : it.type === 'video/mp4' ? icon('video') : html`<img src="${it.url}" alt="${it.alt || ''}" loading="lazy">`}</a>
        <div class="meta"><b class="truncate" title="${it.name}">${it.name}</b><span class="muted">${fmtSize(it.size)} · ${fmtDate(it.createdAt)}</span>
          <div class="row"><button class="btn btn-sm" data-copy="${it.url}">${icon('link')}Copy link</button>${isAdmin() ? html`<button class="btn btn-sm btn-danger" data-del="${it.id}" aria-label="Delete">${icon('trash-2')}</button>` : ''}</div></div></div>`)}</div>`
      : empty({ icon: 'image', title: 'No files yet', text: 'Upload photos of Pamela on stage, event flyers, book covers, the newsletter PDF or the free eBook.' }));
  }, (err) => mount(grid, empty({ icon: 'triangle-alert', title: 'Could not load', text: err.message })));
}
