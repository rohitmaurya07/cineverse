import { Router } from 'express';
import { listProviders, resolvePlaybackBundle } from '../services/playback/PlaybackManager.js';
import { searchSubtitles, getSubtitleDownloadLink } from '../services/opensubtitles.js';

const router = Router();

router.get('/providers', (_req, res) => {
  res.json({ providers: listProviders() });
});

router.get('/resolve/:mediaType/:id', async (req, res, next) => {
  try {
    const mediaType = req.params.mediaType === 'tv' ? 'tv' : 'movie';
    const { id } = req.params;
    const { provider = 'vidnest', season, episode, title, year, languages } = req.query;

    const bundle = await resolvePlaybackBundle(String(provider), id, mediaType, {
      season,
      episode,
      title,
      year,
      languages,
    });

    res.json(bundle);
  } catch (err) {
    next(err);
  }
});

router.get('/subtitles/search', async (req, res, next) => {
  try {
    const { tmdbId, mediaType = 'movie', season, episode, languages } = req.query;
    if (!tmdbId) {
      return res.status(400).json({ error: 'tmdbId is required' });
    }
    const result = await searchSubtitles({ tmdbId, mediaType, season, episode, languages });
    return res.json(result);
  } catch (err) {
    return next(err);
  }
});

router.post('/subtitles/download', async (req, res, next) => {
  try {
    const { fileId } = req.body || {};
    const result = await getSubtitleDownloadLink(fileId);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

export default router;
