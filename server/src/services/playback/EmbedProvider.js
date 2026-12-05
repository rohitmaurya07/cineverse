import { PlaybackProvider } from './PlaybackProvider.js';

export class EmbedProvider extends PlaybackProvider {
  constructor({ id, name, baseUrl, buildMovieUrl, buildTvUrl, audioCapabilities = null }) {
    super({ id, name, kind: 'embed' });
    this.baseUrl = baseUrl;
    this.buildMovieUrl = buildMovieUrl;
    this.buildTvUrl = buildTvUrl;
    this.audioCapabilities = {
      supported: false,
      mode: 'embed-internal',
      origins: [],
      reason: `${name} manages audio tracks inside its embedded player`,
      ...(audioCapabilities || {}),
    };
  }

  async getAvailability(contentId, mediaType) {
    if (!contentId || !['movie', 'tv'].includes(mediaType)) {
      return { supported: true, available: false, reason: 'Invalid content identifier' };
    }
    return {
      supported: true,
      available: true,
      kind: 'embed',
      providerId: this.id,
      providerName: this.name,
    };
  }

  async getPlaybackSource(contentId, mediaType, options = {}) {
    const season = Number(options.season) || 1;
    const episode = Number(options.episode) || 1;

    const embedUrl =
      mediaType === 'tv'
        ? this.buildTvUrl(contentId, season, episode)
        : this.buildMovieUrl(contentId);

    return {
      supported: true,
      type: 'embed',
      providerId: this.id,
      providerName: this.name,
      embedUrl,
      capabilities: {
        subtitles: false,
        audioTracks: Boolean(this.audioCapabilities.supported),
        qualities: false,
        customControls: false,
      },
      audioControl: {
        supported: Boolean(this.audioCapabilities.supported),
        mode: this.audioCapabilities.mode,
        origins: this.audioCapabilities.origins || [],
      },
    };
  }

  async getSubtitles() {
    return {
      supported: false,
      tracks: [],
      reason: `${this.name} manages subtitles inside its embedded player`,
    };
  }

  async getAudioTracks() {
    return {
      supported: Boolean(this.audioCapabilities.supported),
      mode: this.audioCapabilities.mode,
      tracks: [],
      reason: this.audioCapabilities.reason,
    };
  }

  async getSupportedQualities() {
    return {
      supported: false,
      qualities: [],
      reason: `${this.name} manages quality selection inside its embedded player`,
    };
  }
}
