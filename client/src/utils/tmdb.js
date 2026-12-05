const TMDB_IMG_BASE = 'https://image.tmdb.org/t/p';

export function getPosterUrl(path, size = 'w342') {
  if (!path) return '';
  if (path.startsWith('http')) return path;
  return `${TMDB_IMG_BASE}/${size}${path}`;
}

export function getBackdropUrl(path, size = 'w1280') {
  if (!path) return '';
  if (path.startsWith('http')) return path;
  return `${TMDB_IMG_BASE}/${size}${path}`;
}

export function getProfileUrl(path, size = 'w185') {
  if (!path) return '';
  return `${TMDB_IMG_BASE}/${size}${path}`;
}

export function getMediaTitle(item) {
  return item?.title || item?.name || item?.original_title || item?.original_name || 'Untitled';
}

export function getMediaDate(item) {
  return item?.release_date || item?.first_air_date || '';
}

export function getReleaseYear(item) {
  const date = getMediaDate(item);
  return date ? date.slice(0, 4) : '';
}

export function getMediaType(item, fallback = 'movie') {
  if (item?.media_type === 'movie' || item?.media_type === 'tv') return item.media_type;
  if (item?.first_air_date || item?.name) return 'tv';
  if (item?.release_date || item?.title) return 'movie';
  return fallback;
}

export function formatRuntime(minutes) {
  if (!minutes || minutes <= 0) return '';
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}

export function formatSeconds(totalSeconds) {
  const secs = Math.max(0, Math.floor(Number(totalSeconds) || 0));
  const h = Math.floor(secs / 3600);
  const m = Math.floor((secs % 3600) / 60);
  const s = secs % 60;
  const pad = (n) => String(n).padStart(2, '0');
  return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${m}:${pad(s)}`;
}
