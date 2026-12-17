// Files in the Cloudflare R2 bucket (binding MEDIA). Everything lives under site/… and is public,
// served at /api/files/site/… with long-term caching (photos, covers, flyers, newsletter & eBook PDFs).
import { HttpError } from '../lib/http.js';
import { newId } from '../lib/firestore.js';
import { text, auditEntry } from '../lib/util.js';

const ALLOWED = /^(image\/(jpeg|png|webp|gif|avif)|application\/pdf|video\/mp4)$/;
const MAX_IMAGE = 8 * 1048576;
const MAX_PDF = 25 * 1048576;
const MAX_VIDEO = 95 * 1048576; // Cloudflare's request limit is 100 MB
const safe = (name) => String(name || 'file').replace(/[^\w.\-]+/g, '_').replace(/^[_.]+/, '').slice(-80) || 'file';

function bucket(env) {
  if (!env.MEDIA) throw new HttpError(503, 'File storage is not configured: bind an R2 bucket as MEDIA in wrangler.toml.');
  return env.MEDIA;
}

// File signatures ("magic bytes"): the content must really be what its type claims.
const SIGNATURES = {
  'image/jpeg': [[0xFF, 0xD8, 0xFF]], 'image/png': [[0x89, 0x50, 0x4E, 0x47]], 'image/gif': [[0x47, 0x49, 0x46, 0x38]],
  'image/webp': [[0x52, 0x49, 0x46, 0x46]], 'application/pdf': [[0x25, 0x50, 0x44, 0x46]],
};
function matchesType(type, data) {
  if (type === 'video/mp4') return new TextDecoder().decode(new Uint8Array(data.slice(4, 8))) === 'ftyp';
  if (type === 'image/avif') return new TextDecoder().decode(new Uint8Array(data.slice(4, 12))).startsWith('ftyp');
  const head = new Uint8Array(data.slice(0, 8));
  return (SIGNATURES[type] || []).some((sig) => sig.every((b, i) => head[i] === b));
}

async function readUpload(request) {
  const type = (request.headers.get('content-type') || '').split(';')[0].trim();
  if (!ALLOWED.test(type)) throw new HttpError(415, 'Upload a JPG, PNG, WebP, GIF, AVIF image, a PDF or an MP4 video.');
  const max = type === 'application/pdf' ? MAX_PDF : type === 'video/mp4' ? MAX_VIDEO : MAX_IMAGE;
  const tooBig = `${type === 'application/pdf' ? 'PDFs' : type === 'video/mp4' ? 'Videos' : 'Images'} must be smaller than ${max / 1048576} MB.`;
  if (Number(request.headers.get('content-length') || 0) > max) throw new HttpError(413, tooBig);
  const data = await request.arrayBuffer();
  if (data.byteLength > max) throw new HttpError(413, tooBig);
  if (!data.byteLength) throw new HttpError(400, 'The file is empty.');
  if (!matchesType(type, data)) throw new HttpError(415, 'The file content does not match its type.');
  let name = 'file';
  try { name = decodeURIComponent(request.headers.get('x-file-name') || 'file'); } catch { /* keep default */ }
  return { type, data, name: safe(name) };
}

export default function register(add) {
  add('POST', '/admin/media', async ({ db, env, request, user }) => {
    const { type, data, name } = await readUpload(request);
    const id = newId();
    const key = `site/${new Date().getUTCFullYear()}/${id}-${name}`;
    await bucket(env).put(key, data, { httpMetadata: { contentType: type, ...(type === 'application/pdf' ? { contentDisposition: `inline; filename="${name}"` } : {}) } });
    let alt = '';
    try { alt = text(decodeURIComponent(request.headers.get('x-alt') || ''), 200); } catch { /* ignore */ }
    const item = { key, url: `/api/files/${key}`, name, type, size: data.byteLength, alt, uploadedBy: user.name, createdAt: new Date() };
    await db.commit([db.write.set(`media/${id}`, item), db.write.set(...auditEntry(user, 'upload', 'media', id, `Uploaded ${name}`))]);
    return { id, ...item };
  }, { staff: true, raw: true });

  add('DELETE', '/admin/media/:id', async ({ db, env, params, user }) => {
    const item = await db.get(`media/${params.id}`);
    if (!item) throw new HttpError(404, 'File not found.');
    await bucket(env).delete(item.key);
    await db.commit([db.write.delete(`media/${params.id}`), db.write.set(...auditEntry(user, 'delete', 'media', params.id, `Deleted ${item.name}`))]);
    return { ok: true };
  }, { admin: true });

  add('GET', '/files/*key', async ({ env, params, request }) => {
    if (!params.key.startsWith('site/') || params.key.includes('..')) throw new HttpError(404, 'Not found.');
    const obj = await bucket(env).get(params.key);
    if (!obj) return new Response('Not found', { status: 404 });
    const headers = new Headers();
    obj.writeHttpMetadata(headers);
    headers.set('etag', obj.httpEtag);
    headers.set('x-content-type-options', 'nosniff');
    headers.set('content-security-policy', "default-src 'none'; img-src 'self'; style-src 'unsafe-inline'; sandbox");
    headers.set('cache-control', 'public, max-age=31536000, immutable');
    if (request.headers.get('if-none-match') === obj.httpEtag) return new Response(null, { status: 304, headers });
    return new Response(obj.body, { headers });
  }, { public: true });
}
