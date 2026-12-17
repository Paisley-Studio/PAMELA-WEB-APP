// Client for the Cloudflare Worker API. Calls carry the caller's Firebase ID token when signed in.
import { track } from '../core/dom.js';

export class ApiError extends Error {
  constructor(status, data) {
    super(data?.error || `Request failed (${status})`);
    this.status = status;
    this.data = data || {};
  }
}

function send(method, path, opts) {
  const p = request(method, path, opts);
  return method === 'GET' ? p : track(p);
}

async function request(method, path, { body, headers = {}, raw = false } = {}) {
  const token = await import('./auth.js').then((m) => m.idToken()).catch(() => null); // loaded on first use
  let res;
  try {
    res = await fetch(`/api${path}`, {
      method,
      headers: { ...(raw ? {} : { 'content-type': 'application/json' }), ...headers, ...(token ? { authorization: `Bearer ${token}` } : {}) },
      body: body === undefined ? undefined : raw ? body : JSON.stringify(body),
    });
  } catch {
    throw new ApiError(0, { error: 'We could not reach the server. Check your connection and try again.' });
  }
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new ApiError(res.status, data);
  return data;
}

export const api = {
  get: (path) => send('GET', path),
  post: (path, body = {}) => send('POST', path, { body }),
  patch: (path, body = {}) => send('PATCH', path, { body }),
  del: (path) => send('DELETE', path),
  /** Uploads a File as the raw request body (R2 via the Worker). */
  upload: (path, file, extra = {}) => send('POST', path, {
    raw: true, body: file,
    headers: { 'content-type': file.type || 'application/octet-stream', 'x-file-name': encodeURIComponent(file.name || 'file'), ...extra },
  }),
};
