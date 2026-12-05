/**
 * Unified Audio Language Switching controller across all streaming providers.
 * Detects provider capabilities, normalizes genuine audio tracks from provider
 * postMessage APIs or native HLS/HTML5 players, and dispatches track switches.
 */

export const PROVIDER_AUDIO_CAPABILITIES = {
  vidrift: {
    mode: 'vidrift-postmessage',
    supported: true,
    origins: [
      'https://vidrift.net',
      'https://embed.vidrift.net',
      'https://vidrift.in',
      'https://embed.vidrift.in',
    ],
    reason: 'Audio tracks are discovered dynamically from the VidRift player',
  },
  vidfast: {
    mode: 'embed-internal',
    supported: false,
    origins: [],
    reason: 'VidFast manages audio tracks inside its embedded player',
  },
  '111movies': {
    mode: 'embed-internal',
    supported: false,
    origins: [],
    reason: '111Movies manages audio tracks inside its embedded player',
  },
  vidnest: {
    mode: 'embed-internal',
    supported: false,
    origins: [],
    reason: 'VidNest manages audio tracks inside its embedded player',
  },
  vidsrc_mov: {
    mode: 'embed-internal',
    supported: false,
    origins: [],
    reason: 'VidSrc.mov manages audio tracks inside its embedded player',
  },
  vidsrc_buzz: {
    mode: 'embed-internal',
    supported: false,
    origins: [],
    reason: 'VidSrc.buzz manages audio tracks inside its embedded player',
  },
  vidapi: {
    mode: 'embed-internal',
    supported: false,
    origins: [],
    reason: 'VidAPI manages audio tracks inside its embedded player',
  },
  archive_open: {
    mode: 'native-player',
    supported: true,
    origins: [],
    reason: 'Uses native player audio tracks when available',
  },
};

/**
 * Detects the active provider and its audio-switching capabilities.
 */
export function detectAudioCapabilities(bundle, nativeTrackCount = 0) {
  const providerId = bundle?.provider?.id || bundle?.source?.providerId || '';
  const providerName = bundle?.provider?.name || bundle?.source?.providerName || providerId;
  const sourceType = bundle?.source?.type || '';
  const serverControl = bundle?.source?.audioControl;
  const known = PROVIDER_AUDIO_CAPABILITIES[providerId];

  if (sourceType === 'embed') {
    const mode = serverControl?.mode || known?.mode || 'embed-internal';
    const supported =
      typeof serverControl?.supported === 'boolean'
        ? serverControl.supported
        : Boolean(known?.supported);
    const origins = Array.isArray(serverControl?.origins) && serverControl.origins.length > 0
      ? serverControl.origins
      : (known?.origins || []);

    let embedOrigin = '';
    try {
      if (bundle?.source?.embedUrl) {
        embedOrigin = new URL(bundle.source.embedUrl).origin;
      }
    } catch {
      embedOrigin = '';
    }

    const mergedOrigins = embedOrigin && !origins.includes(embedOrigin)
      ? [...origins, embedOrigin]
      : origins;

    return {
      providerId,
      providerName,
      mode: supported ? mode : 'embed-internal',
      supported,
      origins: mergedOrigins,
      reason:
        bundle?.audioTracks?.reason ||
        known?.reason ||
        `${providerName || 'Provider'} manages audio tracks inside its embedded player`,
    };
  }

  if (sourceType === 'hls' || sourceType === 'mp4') {
    const hasNativeTracks = nativeTrackCount > 0;
    return {
      providerId,
      providerName,
      mode: 'native-player',
      supported: hasNativeTracks,
      origins: [],
      reason: hasNativeTracks
        ? ''
        : bundle?.audioTracks?.reason || 'No selectable audio tracks in this stream',
    };
  }

  return {
    providerId,
    providerName,
    mode: 'unavailable',
    supported: false,
    origins: [],
    reason: 'No active playback source',
  };
}

/**
 * Normalizes raw audio track entries into a uniform structure.
 * Never fabricates placeholder tracks.
 */
export function normalizeAudioTracks(rawTracks) {
  if (!Array.isArray(rawTracks)) return [];

  const seen = new Set();
  const normalized = [];

  for (let idx = 0; idx < rawTracks.length; idx += 1) {
    const raw = rawTracks[idx];
    if (!raw) continue;

    let id = '';
    let value = '';
    let label = '';
    let language = '';
    let isDefault = false;

    if (typeof raw === 'string') {
      const trimmed = raw.trim();
      if (!trimmed) continue;
      id = trimmed;
      value = trimmed;
      label = trimmed;
      language = trimmed;
    } else if (typeof raw === 'object') {
      const rawValue = raw.value ?? raw.name ?? raw.label ?? raw.lang ?? raw.language ?? raw.id;
      const rawLabel = raw.label ?? raw.name ?? raw.language ?? raw.lang ?? rawValue;
      const rawId = raw.id ?? rawValue;

      if (rawId === undefined || rawId === null || String(rawId).trim() === '') continue;

      id = String(rawId).trim();
      value = rawValue !== undefined && rawValue !== null ? String(rawValue).trim() : id;
      label = rawLabel !== undefined && rawLabel !== null ? String(rawLabel).trim() : id;
      language = raw.language || raw.lang || '';
      isDefault = Boolean(raw.default || raw.enabled || raw.active);
    } else {
      continue;
    }

    if (seen.has(id)) continue;
    seen.add(id);

    normalized.push({ id, value, label, language, isDefault });
  }

  return normalized;
}

/**
 * Parses a VidRift `vidrift:state` postMessage payload into normalized tracks
 * and the currently selected track ID. Returns null if the message is unrelated
 * or from an untrusted origin.
 */
export function parseVidRiftAudioState(data, origin, allowedOrigins = []) {
  if (!data || typeof data !== 'object' || data.type !== 'vidrift:state') {
    return null;
  }

  if (allowedOrigins.length > 0 && origin && !allowedOrigins.includes(origin)) {
    return null;
  }

  const rawList = data.audios ?? data.audioTracks ?? data.audio_tracks;
  if (!Array.isArray(rawList)) {
    return null;
  }

  const tracks = normalizeAudioTracks(rawList);
  const rawActive = data.audio ?? data.currentAudio ?? data.audioTrack;

  let selectedTrack = '';
  if (rawActive !== undefined && rawActive !== null && String(rawActive).trim() !== '') {
    const activeStr = String(rawActive).trim().toLowerCase();
    const match = tracks.find(
      (t) =>
        t.id.toLowerCase() === activeStr ||
        t.value.toLowerCase() === activeStr ||
        t.label.toLowerCase() === activeStr ||
        (t.language && t.language.toLowerCase() === activeStr)
    );
    selectedTrack = match ? match.id : '';
  }

  if (!selectedTrack && tracks.length > 0) {
    const defaultTrack = tracks.find((t) => t.isDefault) || tracks[0];
    selectedTrack = defaultTrack.id;
  }

  return { tracks, selectedTrack };
}

/**
 * Extracts genuine audio tracks from an hls.js instance.
 */
export function extractHlsAudioTracks(hls) {
  if (!hls || !Array.isArray(hls.audioTracks) || hls.audioTracks.length === 0) {
    return { tracks: [], selectedTrack: '' };
  }

  const tracks = hls.audioTracks.map((t, idx) => ({
    id: String(idx),
    value: String(idx),
    label: t.name || t.lang || `Track ${idx + 1}`,
    language: t.lang || '',
    isDefault: Boolean(t.default),
  }));

  const activeIdx = typeof hls.audioTrack === 'number' && hls.audioTrack >= 0 ? hls.audioTrack : 0;
  const selectedTrack = tracks[activeIdx]?.id || tracks[0]?.id || '';

  return { tracks, selectedTrack };
}

/**
 * Extracts genuine audio tracks from a native HTML5 <video>.audioTracks list.
 */
export function extractNativeVideoAudioTracks(video) {
  const list = video?.audioTracks;
  if (!list || list.length === 0) {
    return { tracks: [], selectedTrack: '' };
  }

  const tracks = Array.from(list).map((t, idx) => ({
    id: t.id || String(idx),
    value: t.id || String(idx),
    label: t.label || t.language || `Track ${idx + 1}`,
    language: t.language || '',
    isDefault: Boolean(t.enabled),
  }));

  const enabledTrack = tracks.find((t) => t.isDefault) || tracks[0];
  return {
    tracks,
    selectedTrack: enabledTrack?.id || '',
  };
}

/**
 * Canonical audio language options for user preferences and track matching.
 */
export const PREFERRED_AUDIO_LANGUAGES = [
  { code: 'en', label: 'English', aliases: ['en', 'eng', 'english'] },
  { code: 'hi', label: 'Hindi', aliases: ['hi', 'hin', 'hindi', 'हिन्दी'] },
  { code: 'pa', label: 'Punjabi', aliases: ['pa', 'pan', 'punjabi', 'panjabi', 'ਪੰਜਾਬੀ'] },
  { code: 'ta', label: 'Tamil', aliases: ['ta', 'tam', 'tamil', 'தமிழ்'] },
  { code: 'te', label: 'Telugu', aliases: ['te', 'tel', 'telugu', 'తెలుగు'] },
  { code: 'es', label: 'Spanish', aliases: ['es', 'spa', 'spanish', 'español', 'espanol'] },
  { code: 'fr', label: 'French', aliases: ['fr', 'fra', 'fre', 'french', 'français', 'francais'] },
  { code: 'de', label: 'German', aliases: ['de', 'deu', 'ger', 'german', 'deutsch'] },
  { code: 'ja', label: 'Japanese', aliases: ['ja', 'jpn', 'japanese', '日本語'] },
  { code: 'ko', label: 'Korean', aliases: ['ko', 'kor', 'korean', '한국어'] },
  { code: 'zh', label: 'Chinese', aliases: ['zh', 'zho', 'chi', 'chinese', 'mandarin', 'cantonese', '中文'] },
  { code: 'ar', label: 'Arabic', aliases: ['ar', 'ara', 'arabic', 'العربية'] },
  { code: 'pt', label: 'Portuguese', aliases: ['pt', 'por', 'portuguese', 'português', 'portugues'] },
  { code: 'it', label: 'Italian', aliases: ['it', 'ita', 'italian', 'italiano'] },
  { code: 'ru', label: 'Russian', aliases: ['ru', 'rus', 'russian', 'русский'] },
  { code: 'bn', label: 'Bengali', aliases: ['bn', 'ben', 'bengali', 'bangla', 'বাংলা'] },
  { code: 'mr', label: 'Marathi', aliases: ['mr', 'mar', 'marathi', 'मराठी'] },
  { code: 'ml', label: 'Malayalam', aliases: ['ml', 'mal', 'malayalam', 'മലയാളം'] },
  { code: 'kn', label: 'Kannada', aliases: ['kn', 'kan', 'kannada', 'ಕನ್ನಡ'] },
];

/**
 * Matches a user's saved preferred language against genuinely available tracks.
 * Returns the matched track object, or null if no verified track matches.
 */
export function findMatchingAudioTrack(tracks, preferredLanguage) {
  const pref = typeof preferredLanguage === 'string' ? preferredLanguage.trim().toLowerCase() : '';
  if (!pref || !Array.isArray(tracks) || tracks.length === 0) {
    return null;
  }

  const entry = PREFERRED_AUDIO_LANGUAGES.find(
    (item) => item.code === pref || item.aliases.includes(pref)
  );
  const aliases = entry ? entry.aliases : [pref];

  // Pass 1: exact match on language code/subtag, label, or value
  for (const track of tracks) {
    const lang = (track.language || '').trim().toLowerCase();
    const baseLang = lang.split(/[-_]/)[0];
    const label = (track.label || '').trim().toLowerCase();
    const value = (track.value || '').trim().toLowerCase();

    if (
      (lang && aliases.includes(lang)) ||
      (baseLang && aliases.includes(baseLang)) ||
      (label && aliases.includes(label)) ||
      (value && aliases.includes(value))
    ) {
      return track;
    }
  }

  // Pass 2: token/word-boundary match inside descriptive labels (e.g. "Hindi (Dolby 5.1)")
  const wordAliases = aliases.filter((a) => a.length > 2);
  for (const track of tracks) {
    const label = (track.label || '').toLowerCase();
    const value = (track.value || '').toLowerCase();
    const combined = `${label} ${value}`;
    const tokens = combined.split(/[\s()[\],.\-_/]+/).filter(Boolean);

    if (wordAliases.some((alias) => tokens.includes(alias))) {
      return track;
    }
  }

  return null;
}

/**
 * Dispatches an audio language switch using the active provider's integration mode.
 */
export function switchAudioTrack({
  mode,
  trackId,
  tracks = [],
  iframeEl = null,
  targetOrigin = '*',
  hls = null,
  video = null,
}) {
  if (mode === 'vidrift-postmessage') {
    if (!iframeEl?.contentWindow) return false;
    const track = tracks.find((t) => t.id === trackId);
    if (!track) return false;

    iframeEl.contentWindow.postMessage(
      {
        type: 'vidrift:set',
        audio: track.value,
      },
      targetOrigin || '*'
    );
    return true;
  }

  if (mode === 'hls') {
    const idx = Number(trackId);
    if (!hls || Number.isNaN(idx)) return false;
    hls.audioTrack = idx;
    return true;
  }

  if (mode === 'html5') {
    const list = video?.audioTracks;
    if (!list || list.length === 0) return false;
    let switched = false;
    for (let idx = 0; idx < list.length; idx += 1) {
      const t = list[idx];
      const id = t.id || String(idx);
      const shouldEnable = id === trackId;
      t.enabled = shouldEnable;
      if (shouldEnable) switched = true;
    }
    return switched;
  }

  return false;
}
