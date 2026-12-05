import { config } from '../config/env.js';
import { apiCache } from './cache.js';

const OPENSUBTITLES_BASE = 'https://api.opensubtitles.com/api/v1';

export async function searchSubtitles({ tmdbId, mediaType, season, episode, languages }) {
  if (!config.apis.openSubtitlesApiKey) {
    return {
      configured: false,
      subtitles: [],
      message: 'OpenSubtitles API key not configured',
    };
  }

  const cacheKey = `subs:${mediaType}:${tmdbId}:${season || ''}:${episode || ''}:${languages || 'all'}`;
  const cached = apiCache.get(cacheKey);
  if (cached) return cached;

  const url = new URL(`${OPENSUBTITLES_BASE}/subtitles`);
  if (mediaType === 'tv' && season && episode) {
    url.searchParams.set('parent_tmdb_id', String(tmdbId));
    url.searchParams.set('season_number', String(season));
    url.searchParams.set('episode_number', String(episode));
  } else {
    url.searchParams.set('tmdb_id', String(tmdbId));
  }
  if (languages) {
    url.searchParams.set('languages', languages);
  }

  const response = await fetch(url.toString(), {
    headers: {
      'Api-Key': config.apis.openSubtitlesApiKey,
      'User-Agent': config.apis.openSubtitlesUserAgent,
      Accept: 'application/json',
    },
  });

  if (!response.ok) {
    return {
      configured: true,
      subtitles: [],
      message: `OpenSubtitles search failed (${response.status})`,
    };
  }

  const payload = await response.json();
  const subtitles = (payload.data || []).slice(0, 20).map((item) => {
    const attrs = item.attributes || {};
    const file = attrs.files?.[0] || {};
    return {
      id: item.id,
      fileId: file.file_id || null,
      language: attrs.language || 'en',
      release: attrs.release || attrs.feature_details?.title || 'Subtitle',
      downloadCount: attrs.download_count || 0,
      fps: attrs.fps || null,
    };
  });

  const result = { configured: true, subtitles };
  apiCache.set(cacheKey, result, 15 * 60 * 1000);
  return result;
}

export async function getSubtitleDownloadLink(fileId) {
  if (!config.apis.openSubtitlesApiKey || !fileId) {
    return { supported: false, reason: 'OpenSubtitles API key or fileId missing' };
  }

  const response = await fetch(`${OPENSUBTITLES_BASE}/download`, {
    method: 'POST',
    headers: {
      'Api-Key': config.apis.openSubtitlesApiKey,
      'User-Agent': config.apis.openSubtitlesUserAgent,
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({ file_id: Number(fileId) }),
  });

  if (!response.ok) {
    return { supported: false, reason: `Download authorization failed (${response.status})` };
  }

  const data = await response.json();
  return {
    supported: true,
    link: data.link || null,
    fileName: data.file_name || '',
    remaining: data.remaining ?? null,
  };
}
