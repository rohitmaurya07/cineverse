/**
 * Unified PlaybackProvider contract.
 * All providers must implement these methods and return `{ supported: false, reason }`
 * for capabilities they do not natively expose.
 */
export class PlaybackProvider {
  constructor({ id, name, kind }) {
    this.id = id;
    this.name = name;
    this.kind = kind; // 'hls' | 'mp4' | 'embed'
  }

  async getAvailability(_contentId, _mediaType, _options = {}) {
    return { supported: false, available: false, reason: 'Not implemented' };
  }

  async getPlaybackSource(_contentId, _mediaType, _options = {}) {
    return { supported: false, reason: 'Not implemented' };
  }

  async getSubtitles(_contentId, _mediaType, _options = {}) {
    return { supported: false, tracks: [], reason: 'Subtitles not exposed by this provider' };
  }

  async getAudioTracks(_contentId, _mediaType, _options = {}) {
    return { supported: false, tracks: [], reason: 'Audio track selection not exposed by this provider' };
  }

  async getSupportedQualities(_contentId, _mediaType, _options = {}) {
    return { supported: false, qualities: [], reason: 'Quality selection not exposed by this provider' };
  }
}
