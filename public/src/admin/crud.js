// Generic list + form editor for website collections (speaking, events, books, testimonials…).
// Saves go straight to Firestore (allowed by the Security Rules), each with an audit entry, and the
// public site picks them up on the next page load.
import { html, mount, $, debounce } from '../core/dom.js';
import { icon, empty, pageHead, badge } from '../components/ui.js';
import { formModal } from '../components/form.js';
import { confirmDialog } from '../components/modal.js';
import { toast, toastError } from '../components/toast.js';
import * as db from '../services/db.js';
import { invalidate } from '../services/content.js';

/**
 * crudPage(el, { collection, title, icon, lede, noun, columns: [{ label, render(row) }], fields(row),
 *   toDoc(values, row), toForm(row), idFor(values), sort, order, searchText(row), canDelete, defaults, seed })
 * `seed` (built-in rows) offers a one-click import when the collection is still empty.
 */
export function crudPage(el, cfg) {
  const root = el.appendChild(document.createElement('div'));
  let rows = []; let search = '';
  mount(root, html`
    ${pageHead({ title: cfg.title, icon: cfg.icon, lede: cfg.lede, actions: html`${cfg.extraActions || ''}<a class="btn" href="${cfg.publicHref || '/'}" target="_blank" rel="noopener">${icon('globe')}View on site</a><button class="btn btn-primary" data-new>${icon('plus')}Add ${cfg.noun}</button>` })}
    <section class="card card-flush">
      <div class="toolbar"><label class="search">${icon('search')}<input class="input" placeholder="Search ${cfg.title.toLowerCase()}" data-search></label><span class="grow"></span><span class="small muted" data-count></span></div>
      <div data-list><div class="loading"><div class="spinner"></div></div></div>
    </section>`);
  const list = $('[data-list]', root);

  const render = () => {
    const q = search.toLowerCase();
    const shown = rows.filter((r) => !q || (cfg.searchText ? cfg.searchText(r) : JSON.stringify(r)).toLowerCase().includes(q)).sort(cfg.sort || byOrder);
    $('[data-count]', root).textContent = `${shown.length} ${cfg.noun}${shown.length === 1 ? '' : 's'}`;
    mount(list, shown.length ? html`<div class="table-wrap"><table class="table"><thead><tr>${cfg.columns.map((c) => html`<th>${c.label}</th>`)}<th>Visible</th><th class="right">Actions</th></tr></thead><tbody>
      ${shown.map((r) => html`<tr class="clickable" data-edit="${r.id}">${cfg.columns.map((c) => html`<td>${c.render(r)}</td>`)}
        <td>${r.active === false || r.published === false ? badge('Hidden', 'mute') : badge('Live', 'ok')}</td>
        <td class="right nowrap"><button class="btn btn-sm" data-edit="${r.id}">${icon('pencil')}Edit</button>${cfg.canDelete === false ? '' : html`<button class="btn btn-sm btn-danger" data-del="${r.id}" aria-label="Delete">${icon('trash-2')}</button>`}</td></tr>`)}
    </tbody></table></div>` : empty({ icon: cfg.icon, title: `No ${cfg.noun}s yet`, text: cfg.seed ? 'The website is showing the built-in content. Import it to start editing, or add your own.' : '', action: html`<div class="row row-wrap" style="justify-content:center">${cfg.seed ? html`<button class="btn" data-seed>${icon('download')}Import built-in ${cfg.noun}s</button>` : ''}<button class="btn btn-primary" data-new>${icon('plus')}Add ${cfg.noun}</button></div>` }));
  };

  const edit = (row = null) => formModal({
    title: row ? `Edit ${cfg.noun}` : `New ${cfg.noun}`, size: cfg.size || 'lg', submitLabel: row ? 'Save changes' : `Add ${cfg.noun}`,
    fields: cfg.fields(row), values: row ? (cfg.toForm ? cfg.toForm(row) : row) : (cfg.defaults || {}),
    onSubmit: async (v) => {
      const data = await cfg.toDoc(v, row);
      const id = row ? row.id : cfg.idFor ? cfg.idFor(v) : null;
      if (!row && id && rows.some((r) => r.id === id)) throw new Error(`A ${cfg.noun} with that web address already exists. Change the title or link.`);
      await db.save(cfg.collection, id, data, `${row ? 'Updated' : 'Added'} ${cfg.noun}: ${data.name || data.title || data.outlet || data.q || id}`);
      invalidate();
      toast(row ? 'Saved. The website shows it on the next page load.' : `${cfg.noun[0].toUpperCase() + cfg.noun.slice(1)} added.`);
    },
  });

  root.addEventListener('click', async (e) => {
    if (e.target.closest('[data-new]')) { edit(); return; }
    if (e.target.closest('[data-seed]')) {
      try {
        for (const [i, s] of cfg.seed.entries()) await db.save(cfg.collection, s.slug || `${cfg.collection}-${i + 1}`, { active: true, ...s }, `Imported ${cfg.noun}: ${s.name || s.title || s.outlet || s.q}`);
        invalidate(); toast('Imported. You can now edit everything.');
      } catch (err) { toastError(err); }
      return;
    }
    const del = e.target.closest('[data-del]');
    if (del) {
      e.stopPropagation();
      const row = rows.find((r) => r.id === del.dataset.del);
      const name = row.name || row.title || row.outlet || row.q;
      if (await confirmDialog({ title: `Delete this ${cfg.noun}?`, text: `"${name}" will be removed from the website. To hide it temporarily, edit it and untick "Show on website" instead.`, confirmLabel: 'Delete', danger: true })) {
        try { await db.remove(cfg.collection, row.id, `Deleted ${cfg.noun}: ${name}`); invalidate(); toast('Deleted.'); } catch (err) { toastError(err); }
      }
      return;
    }
    const ed = e.target.closest('[data-edit]');
    if (ed) edit(rows.find((r) => r.id === ed.dataset.edit));
  });
  $('[data-search]', root).addEventListener('input', debounce((e) => { search = e.target.value; render(); }, 150));
  return db.watch(cfg.collection, cfg.order || {}, (r) => { rows = r; render(); }, (err) => mount(list, empty({ icon: 'triangle-alert', title: 'Could not load', text: err.message })));
}

export const slugify = (s) => String(s || '').toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);
export const byOrder = (a, b) => (a.order ?? 99) - (b.order ?? 99);
export const thumb = (src, fallback = 'image') => html`<span class="avatar" style="border-radius:10px">${src ? html`<img src="${src}" alt="">` : icon(fallback)}</span>`;
export const showField = { name: 'active', label: 'Show on website', type: 'checkbox', span: 6 };
export const orderField = { name: 'order', label: 'Order (lower shows first)', type: 'number', span: 6 };

// Icons offered when choosing how an item is shown.
export const ICON_CHOICES = ['mic', 'presentation', 'trending-up', 'users-round', 'radio', 'tv', 'messages-square', 'heart', 'heart-handshake', 'crown', 'star', 'globe', 'book-open', 'feather', 'lightbulb', 'target', 'award', 'sparkles', 'briefcase', 'calendar-heart', 'podcast', 'video', 'shield-check', 'zap']
  .map((k) => [k, k.replace(/-/g, ' ')]);
