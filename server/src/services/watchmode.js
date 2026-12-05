import { config } from '../config/env.js';
import { apiCache } from './cache.js';

const WATCHMODE_BASE_URL = 'https://api.watchmode.com/v1';

export async function getStreamingAvailability(tmdbId, mediaType) {
  if (!config.apis.watchmodeApiKey) {
    return {
      configured: false,
      sources: [],
      message: 'Watchmode API key not configured',
    };
  }

  const cacheKey = `watchmode:${mediaType}:${tmdbId}`;
  const cached = apiCache.get(cacheKey);
  if (cached) return cached;

  const searchField = mediaType === 'tv' ? 'tmdb_tv_id' : 'tmdb_movie_id';
  const searchUrl = new URL(`${WATCHMODE_BASE_URL}/search/`);
  searchUrl.searchParams.set('apiKey', config.apis.watchmodeApiKey);
  searchUrl.searchParams.set('search_field', searchField);
  searchUrl.searchParams.set('search_value', String(tmdbId));

  const searchRes = await fetch(searchUrl.toString());
  if (!searchRes.ok) {
    return { configured: true, sources: [], message: `Watchmode lookup failed (${searchRes.status})` };
  }

  const searchData = await searchRes.json();
  const titleId = searchData?.title_results?.[0]?.id;
  if (!titleId) {
    const emptyResult = { configured: true, sources: [], titleId: null };
    apiCache.set(cacheKey, emptyResult, 15 * 60 * 1000);
    return emptyResult;
  }

  const sourcesUrl = new URL(`${WATCHMODE_BASE_URL}/title/${titleId}/sources/`);
  sourcesUrl.searchParams.set('apiKey', config.apis.watchmodeApiKey);

  const sourcesRes = await fetch(sourcesUrl.toString());
  if (!sourcesRes.ok) {
    return { configured: true, sources: [], titleId };
  }

  const sources = await sourcesRes.json();
  const result = {
    configured: true,
    titleId,
    sources: Array.isArray(sources) ? sources : [],
  };
  apiCache.set(cacheKey, result, 15 * 60 * 1000);
  return result;
}
