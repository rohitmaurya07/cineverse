import { config } from '../config/env.js';
import { apiCache } from './cache.js';

const TMDB_BASE_URL = 'https://api.themoviedb.org/3';

export class ExternalApiError extends Error {
  constructor(message, status = 502, code = 'EXTERNAL_API_ERROR') {
    super(message);
    this.status = status;
    this.code = code;
  }
}

function buildTmdbHeaders() {
  const headers = { Accept: 'application/json' };
  if (config.apis.tmdbReadAccessToken) {
    headers.Authorization = `Bearer ${config.apis.tmdbReadAccessToken}`;
  }
  return headers;
}

export async function tmdbFetch(path, params = {}, ttlMs = 5 * 60 * 1000) {
  const hasToken = Boolean(config.apis.tmdbReadAccessToken);
  const hasKey = Boolean(config.apis.tmdbApiKey);

  if (!hasToken && !hasKey) {
    throw new ExternalApiError(
      'TMDB API credentials are not configured. Set TMDB_API_KEY or TMDB_READ_ACCESS_TOKEN in server/.env.',
      503,
      'TMDB_NOT_CONFIGURED'
    );
  }

  const url = new URL(`${TMDB_BASE_URL}${path}`);
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      url.searchParams.set(key, String(value));
    }
  });

  if (!hasToken && hasKey) {
    url.searchParams.set('api_key', config.apis.tmdbApiKey);
  }

  const cacheKey = `tmdb:${url.toString()}`;
  const cached = apiCache.get(cacheKey);
  if (cached) return cached;

  const response = await fetch(url.toString(), {
    headers: buildTmdbHeaders(),
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => '');
    throw new ExternalApiError(
      `TMDB request failed (${response.status}): ${errText || response.statusText}`,
      response.status,
      'TMDB_REQUEST_FAILED'
    );
  }

  const data = await response.json();
  apiCache.set(cacheKey, data, ttlMs);
  return data;
}

export async function getHomeSections() {
  const [
    trendingMovies,
    popularMovies,
    trendingTv,
    popularTv,
    recentlyReleased,
    topRated,
  ] = await Promise.all([
    tmdbFetch('/trending/movie/week'),
    tmdbFetch('/movie/popular'),
    tmdbFetch('/trending/tv/week'),
    tmdbFetch('/tv/popular'),
    tmdbFetch('/movie/now_playing'),
    tmdbFetch('/movie/top_rated'),
  ]);

  return {
    trendingMovies: trendingMovies.results || [],
    popularMovies: popularMovies.results || [],
    trendingTv: trendingTv.results || [],
    popularTv: popularTv.results || [],
    recentlyReleased: recentlyReleased.results || [],
    topRated: topRated.results || [],
  };
}
