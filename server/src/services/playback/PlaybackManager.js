import { EmbedProvider } from './EmbedProvider.js';
import { OpenMediaProvider } from './OpenMediaProvider.js';

const providers = [
  new EmbedProvider({
    id: 'vidnest',
    name: 'VidNest',
    baseUrl: 'https://vidnest.fun',
    buildMovieUrl: (id) => `https://vidnest.fun/movie/${id}`,
    buildTvUrl: (id, s, e) => `https://vidnest.fun/tv/${id}/${s}/${e}`,
  }),
  new EmbedProvider({
    id: 'vidapi',
    name: 'VidAPI',
    baseUrl: 'https://vidapi.xyz',
    buildMovieUrl: (id) => `https://vidapi.xyz/embed/movie/${id}`,
    buildTvUrl: (id, s, e) => `https://vidapi.xyz/embed/tv/${id}/${s}/${e}`,
  }),
  new EmbedProvider({
    id: 'vidfast',
    name: 'VidFast',
    baseUrl: 'https://vidfast.vc',
    buildMovieUrl: (id) => `https://vidfast.vc/movie/${id}`,
    buildTvUrl: (id, s, e) => `https://vidfast.vc/tv/${id}/${s}/${e}`,
  }),
  new EmbedProvider({
    id: '111movies',
    name: '111Movies',
    baseUrl: 'https://111movies.net',
    buildMovieUrl: (id) => `https://111movies.net/movie/${id}`,
    buildTvUrl: (id, s, e) => `https://111movies.net/tv/${id}/${s}/${e}`,
  }),
  new EmbedProvider({
    id: 'vidrift',
    name: 'VidRift',
    baseUrl: 'https://vidrift.net',
    buildMovieUrl: (id) => `https://vidrift.net/movie/${id}`,
    buildTvUrl: (id, s, e) => `https://vidrift.net/tv/${id}/${s}/${e}`,
    audioCapabilities: {
      supported: true,
      mode: 'vidrift-postmessage',
      origins: [
        'https://vidrift.net',
        'https://embed.vidrift.net',
        'https://vidrift.in',
        'https://embed.vidrift.in',
      ],
      reason: 'Audio tracks are discovered dynamically from the VidRift player',
    },
  }),
  new EmbedProvider({
    id: 'vidsrc_mov',
    name: 'VidSrc.mov',
    baseUrl: 'https://vidsrc.mov',
    buildMovieUrl: (id) => `https://vidsrc.mov/embed/movie/${id}`,
    buildTvUrl: (id, s, e) => `https://vidsrc.mov/embed/tv/${id}/${s}/${e}`,
  }),
  new EmbedProvider({
    id: 'vidsrc_buzz',
    name: 'VidSrc.buzz',
    baseUrl: 'https://vidsrc.buzz',
    buildMovieUrl: (id) => `https://vidsrc.buzz/embed/movie/${id}`,
    buildTvUrl: (id, s, e) => `https://vidsrc.buzz/embed/tv/${id}/${s}/${e}`,
  }),
  new OpenMediaProvider(),
];

const providerMap = new Map(providers.map((p) => [p.id, p]));

export function listProviders() {
  return providers.map((p) => ({
    id: p.id,
    name: p.name,
    kind: p.kind,
  }));
}

export function getProvider(providerId) {
  return providerMap.get(providerId) || null;
}

export async function resolvePlaybackBundle(providerId, contentId, mediaType, options = {}) {
  const provider = getProvider(providerId) || providers[0];
  const [availability, source, subtitles, audioTracks, qualities] = await Promise.all([
    provider.getAvailability(contentId, mediaType, options),
    provider.getPlaybackSource(contentId, mediaType, options),
    provider.getSubtitles(contentId, mediaType, options),
    provider.getAudioTracks(contentId, mediaType, options),
    provider.getSupportedQualities(contentId, mediaType, options),
  ]);

  return {
    provider: { id: provider.id, name: provider.name, kind: provider.kind },
    availability,
    source,
    subtitles,
    audioTracks,
    qualities,
  };
}
