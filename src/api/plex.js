import { PLEX_CONFIG } from '../config.js';

const BASE = '/plex-api';

function plexUrl(path) {
  const sep = path.includes('?') ? '&' : '?';
  return `${BASE}${path}${sep}X-Plex-Token=${PLEX_CONFIG.token}`;
}

export async function fetchLibraries() {
  const res = await fetch(plexUrl('/library/sections'), {
    headers: { Accept: 'application/json' },
  });
  if (!res.ok) throw new Error(`Plex error ${res.status}`);
  const text = await res.text();
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error('Plex ha restituito XML. Controlla la configurazione del proxy.');
  }
  return data.MediaContainer.Directory.map((d) => ({
    key: d.key,
    title: d.title,
    type: d.type,
  }));
}

export async function fetchMovies(libraryKey) {
  const res = await fetch(plexUrl(`/library/sections/${libraryKey}/all`), {
    headers: { Accept: 'application/json' },
  });
  if (!res.ok) throw new Error(`Plex error ${res.status}`);
  const text = await res.text();
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error('Plex ha restituito XML. Controlla la configurazione del proxy.');
  }
  return (data.MediaContainer.Metadata || []).map((m) => ({
    ratingKey: m.ratingKey,
    title: m.title,
    year: m.year,
    thumb: m.thumb,
    rating: m.rating,
    duration: m.duration,
    addedAt: m.addedAt,
  }));
}

export function posterUrl(thumb) {
  return plexUrl(thumb);
}

export function plexDeepLink(ratingKey) {
  return `http://${PLEX_CONFIG.ip}:${PLEX_CONFIG.port}/web/index.html#!/server/details?key=/library/metadata/${ratingKey}`;
}
