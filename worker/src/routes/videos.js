// Admin → Videos: the team pastes a YouTube link, this looks up its title and shape.
import { HttpError } from '../lib/http.js';
import { youtubeId, isShortsLink } from '../../../public/src/config/youtube.js';

export default function register(add) {
  add('POST', '/videos/lookup', async ({ body }) => {
    const id = youtubeId(body.url);
    if (!id) throw new HttpError(400, 'That is not a YouTube video link. Copy the link from YouTube (Share → Copy link).');
    const res = await fetch(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(`https://www.youtube.com/watch?v=${id}`)}`);
    if (!res.ok) throw new HttpError(400, 'YouTube could not open that video. Check it is Public or Unlisted and allows embedding.');
    const info = await res.json();
    // A /shorts/ address stays put for vertical videos and redirects for landscape ones.
    let portrait = isShortsLink(body.url);
    if (!portrait) portrait = (await fetch(`https://www.youtube.com/shorts/${id}`, { method: 'HEAD', redirect: 'manual' }).catch(() => null))?.status === 200;
    return { id, portrait, title: String(info.title || '').slice(0, 140) };
  }, { staff: true });
}
