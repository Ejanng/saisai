// GET /api/photos  (Authorization: Bearer <token>)  ->  { main, photos[], message? }
// Proxies the GitHub-hosted photo API set in PHOTOS_API_URL, only after the PIN was entered.
import { authorizedSite } from './_auth.js';

type PhotoData = { main: string; photos: string[]; message?: string };

const IMAGE_RE = /\.(jpe?g|png|gif|webp|avif|svg)$/i;

const PLACEHOLDER: PhotoData = {
  main: '/placeholders/main.svg',
  photos: [1, 2, 3, 4, 5, 6].map((n) => `/placeholders/${n}.svg`),
};

function normalize(raw: unknown, base: string): PhotoData {
  const abs = (u: string) => new URL(u, base).href;

  // Format 2 / 3: array of URLs, or GitHub contents API entries
  if (Array.isArray(raw)) {
    const entries = raw
      .map((item) => {
        if (typeof item === 'string') return { name: item, url: item };
        const o = item as { type?: string; name?: string; download_url?: string };
        if (o?.type === 'file' && o.download_url && IMAGE_RE.test(o.name ?? '')) {
          return { name: o.name!, url: o.download_url };
        }
        return null;
      })
      .filter((e): e is { name: string; url: string } => e !== null)
      .sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));

    const mainEntry = entries.find((e) => /(^|\/)main\.[a-z]+$/i.test(e.name)) ?? entries[0];
    if (!mainEntry) return PLACEHOLDER;
    const rest = entries.filter((e) => e !== mainEntry).map((e) => abs(e.url));
    return { main: abs(mainEntry.url), photos: rest.length ? rest : [abs(mainEntry.url)] };
  }

  // Format 1: { main, photos, message }
  const o = (raw ?? {}) as { main?: unknown; photos?: unknown; message?: unknown };
  const photos = Array.isArray(o.photos) ? o.photos.filter((p): p is string => typeof p === 'string').map(abs) : [];
  const main = typeof o.main === 'string' ? abs(o.main) : photos[0];
  if (!main) return PLACEHOLDER;
  return {
    main,
    photos: photos.length ? photos : [main],
    ...(typeof o.message === 'string' ? { message: o.message } : {}),
  };
}

export async function GET(request: Request): Promise<Response> {
  if (!authorizedSite(request)) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const source = process.env.PHOTOS_API_URL;
  if (!source) return Response.json(PLACEHOLDER);

  try {
    const res = await fetch(source, { headers: { Accept: 'application/json' } });
    if (!res.ok) throw new Error(`upstream ${res.status}`);
    const data = normalize(await res.json(), source);
    return Response.json(data, { headers: { 'Cache-Control': 'private, max-age=300' } });
  } catch (err) {
    console.error('photos api failed:', err);
    return Response.json({ ...PLACEHOLDER, error: 'Could not load photos from GitHub' }, { status: 200 });
  }
}
