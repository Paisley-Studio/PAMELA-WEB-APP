// YouTube link handling, shared by the admin, the website and the Worker.
const ID = /^[\w-]{11}$/;

/** Video id from any YouTube link (watch, youtu.be, shorts, live, embed), or ''. */
export function youtubeId(link) {
  const v = String(link || '').trim();
  if (ID.test(v)) return v;
  try {
    const u = new URL(/^https?:\/\//i.test(v) ? v : `https://${v}`);
    const host = u.hostname.replace(/^(www|m|music)\./, '');
    let id = '';
    if (host === 'youtu.be') id = u.pathname.split('/')[1];
    else if (host === 'youtube.com' || host === 'youtube-nocookie.com') id = u.searchParams.get('v') || /^\/(?:shorts|live|embed|v)\/([^/]+)/.exec(u.pathname)?.[1];
    return ID.test(id || '') ? id : '';
  } catch { return ''; }
}

export const isShortsLink = (link) => /\/shorts\//i.test(String(link || ''));
