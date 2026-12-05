import { PlaybackProvider } from './PlaybackProvider.js';
import { searchSubtitles } from '../opensubtitles.js';
import { apiCache } from '../cache.js';

/**
 * Authorized public-domain & openly-licensed media provider backed by Internet Archive.
 * Searches Internet Archive's official metadata API by title/year for feature_films.
 * Never fabricates URLs: only returns streams that exist in Archive.org's file manifest.
 */
export class OpenMediaProvider extends PlaybackProvider {
  constructor() {
    super({
      id: 'archive_open',
      name: 'Public Domain Archive',
      kind: 'html5',
    });
  }

  async findArchiveMatch(title, year) {
    if (!title) return null;
    const cacheKey = `archive:${title}:${year || ''}`;
    const cached = apiCache.get(cacheKey);
    if (cached !== null) return cached;

    const queryParts = [`title:("${title.replace(/"/g, '')}")`, 'collection:(feature_films OR opensource_movies)'];
    if (year) {
      queryParts.push(`year:${year}`);
    }

    const searchUrl = new URL('https://archive.org/advancedsearch.php');
    searchUrl.searchParams.set('q', queryParts.join(' AND '));
    searchUrl.searchParams.set('fl[]', 'identifier,title,year');
    searchUrl.searchParams.set('rows', '3');
    searchUrl.searchParams.set('output', 'json');

    try {
      const res = await fetch(searchUrl.toString());
      if (!res.ok) return null;
      const data = await res.json();
      const docs = data?.response?.docs || [];
      if (docs.length === 0) {
        apiCache.set(cacheKey, false, 15 * 60 * 1000);
        return null;
      }

      const identifier = docs[0].identifier;
      const metaRes = await fetch(`https://archive.org/metadata/${encodeURIComponent(identifier)}`);
      if (!metaRes.ok) return null;
      const meta = await metaRes.json();
      const files = meta?.files || [];

      const mp4Files = files
        .filter((f) => typeof f.name === 'string' && f.name.toLowerCase().endsWith('.mp4'))
        .sort((a, b) => Number(b.size || 0) - Number(a.size || 0));

      const m3u8File = files.find(
        (f) => typeof f.name === 'string' && f.name.toLowerCase().endsWith('.m3u8')
      );

      if (!m3u8File && mp4Files.length === 0) {
        apiCache.set(cacheKey, false, 15 * 60 * 1000);
        return null;
      }

      const sources = mp4Files.slice(0, 3).map((file) => ({
        quality: file.height ? `${file.height}p` : 'Standard',
        url: `https://archive.org/download/${encodeURIComponent(identifier)}/${encodeURIComponent(file.name)}`,
        mimeType: 'video/mp4',
      }));

      const match = {
        identifier,
        title: docs[0].title || title,
        hlsUrl: m3u8File
          ? `https://archive.org/download/${encodeURIComponent(identifier)}/${encodeURIComponent(m3u8File.name)}`
          : null,
        sources,
      };
      apiCache.set(cacheKey, match, 30 * 60 * 1000);
      return match;
    } catch {
      return null;
    }
  }

  async getAvailability(_contentId, mediaType, options = {}) {
    if (mediaType !== 'movie' || !options.title) {
      return {
        supported: true,
        available: false,
        reason: 'Public domain lookup requires movie title metadata',
      };
    }

    const match = await this.findArchiveMatch(options.title, options.year);
    return {
      supported: true,
      available: Boolean(match),
      kind: match?.hlsUrl ? 'hls' : 'mp4',
      providerId: this.id,
      providerName: this.name,
      reason: match ? undefined : 'No matching public-domain release found on Internet Archive',
    };
  }

  async getPlaybackSource(_contentId, mediaType, options = {}) {
    if (mediaType !== 'movie') {
      return {
        supported: false,
        reason: 'Public Domain Archive currently indexes feature films only',
      };
    }

    const match = await this.findArchiveMatch(options.title, options.year);
    if (!match) {
      return {
        supported: false,
        reason: 'No authorized public-domain stream found for this title',
      };
    }

    const primaryUrl = match.hlsUrl || match.sources[0]?.url;
    return {
      supported: true,
      type: match.hlsUrl ? 'hls' : 'mp4',
      providerId: this.id,
      providerName: this.name,
      streamUrl: primaryUrl,
      sources: match.sources,
      capabilities: {
        subtitles: true,
        audioTracks: false,
        qualities: match.sources.length > 0,
        customControls: true,
      },
      audioControl: {
        supported: false,
        mode: 'native-player',
        origins: [],
      },
    };
  }

  async getSubtitles(contentId, mediaType, options = {}) {
    const result = await searchSubtitles({
      tmdbId: contentId,
      mediaType,
      season: options.season,
      episode: options.episode,
      languages: options.languages,
    });
    if (!result.configured) {
      return {
        supported: false,
        tracks: [],
        reason: result.message,
      };
    }
    return {
      supported: true,
      tracks: result.subtitles,
    };
  }

  async getAudioTracks() {
    return {
      supported: false,
      mode: 'native-player',
      tracks: [],
      reason: 'Public Domain Archive streams include a single default audio track',
    };
  }

  async getSupportedQualities(_contentId, mediaType, options = {}) {
    if (mediaType !== 'movie') {
      return { supported: false, qualities: [], reason: 'Unsupported media type' };
    }
    const match = await this.findArchiveMatch(options.title, options.year);
    if (!match || match.sources.length === 0) {
      return { supported: false, qualities: [], reason: 'No selectable qualities available' };
    }
    return {
      supported: true,
      qualities: match.sources.map((s) => ({ label: s.quality, url: s.url })),
    };
  }
}
