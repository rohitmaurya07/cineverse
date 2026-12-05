import { config } from '../config/env.js';
import { apiCache } from './cache.js';

const YOUTUBE_SEARCH_URL = 'https://www.googleapis.com/youtube/v3/search';

export async function searchOfficialTrailer(title, year = '', mediaType = 'movie') {
  if (!config.apis.youtubeApiKey) {
    return {
      configured: false,
      videoId: null,
      items: [],
    };
  }

  const query = `${title} ${year} ${mediaType === 'tv' ? 'TV series' : ''} official trailer`.trim();
  const cacheKey = `yt:${query}`;
  const cached = apiCache.get(cacheKey);
  if (cached) return cached;

  const url = new URL(YOUTUBE_SEARCH_URL);
  url.searchParams.set('part', 'snippet');
  url.searchParams.set('q', query);
  url.searchParams.set('type', 'video');
  url.searchParams.set('maxResults', '3');
  url.searchParams.set('videoEmbeddable', 'true');
  url.searchParams.set('key', config.apis.youtubeApiKey);

  const response = await fetch(url.toString());
  if (!response.ok) {
    return { configured: true, videoId: null, items: [] };
  }

  const data = await response.json();
  const items = (data.items || []).map((item) => ({
    videoId: item.id?.videoId,
    title: item.snippet?.title,
    channelTitle: item.snippet?.channelTitle,
    thumbnail: item.snippet?.thumbnails?.medium?.url || '',
  }));

  const result = {
    configured: true,
    videoId: items[0]?.videoId || null,
    items,
  };
  apiCache.set(cacheKey, result, 60 * 60 * 1000);
  return result;
}
