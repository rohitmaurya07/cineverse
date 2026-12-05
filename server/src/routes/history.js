import { Router } from 'express';
import { PlaybackHistory } from '../models/PlaybackHistory.js';
import { requireAuth } from '../middleware/auth.js';
import { requireDatabase } from '../middleware/requireDb.js';

const router = Router();

router.use(requireDatabase, requireAuth);

router.get('/', async (req, res, next) => {
  try {
    const items = await PlaybackHistory.find({ userId: req.userId })
      .sort({ lastWatchedAt: -1 })
      .limit(100);
    res.json({ items });
  } catch (err) {
    next(err);
  }
});

router.get('/continue-watching', async (req, res, next) => {
  try {
    const items = await PlaybackHistory.find({
      userId: req.userId,
      completed: false,
      currentPosition: { $gt: 0 },
    })
      .sort({ lastWatchedAt: -1 })
      .limit(20);
    res.json({ items });
  } catch (err) {
    next(err);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const {
      tmdbId,
      mediaType,
      title,
      posterPath = '',
      backdropPath = '',
      season = null,
      episode = null,
      episodeTitle = '',
      currentPosition = 0,
      totalDuration = 0,
      completed,
    } = req.body || {};

    if (!tmdbId || !['movie', 'tv'].includes(mediaType) || !title) {
      return res.status(400).json({ error: 'tmdbId, valid mediaType, and title are required' });
    }

    const pos = Math.max(0, Number(currentPosition) || 0);
    const dur = Math.max(0, Number(totalDuration) || 0);
    const autoCompleted = dur > 0 && pos / dur >= 0.9;
    const isCompleted = typeof completed === 'boolean' ? completed : autoCompleted;

    const filter = {
      userId: req.userId,
      tmdbId: Number(tmdbId),
      mediaType,
      season: mediaType === 'tv' ? Number(season) || 1 : null,
      episode: mediaType === 'tv' ? Number(episode) || 1 : null,
    };

    const item = await PlaybackHistory.findOneAndUpdate(
      filter,
      {
        $set: {
          title,
          posterPath,
          backdropPath,
          episodeTitle,
          currentPosition: pos,
          totalDuration: dur,
          completed: isCompleted,
          lastWatchedAt: new Date(),
        },
      },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );

    return res.json({ item });
  } catch (err) {
    return next(err);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    await PlaybackHistory.deleteOne({ _id: req.params.id, userId: req.userId });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

router.delete('/', async (req, res, next) => {
  try {
    await PlaybackHistory.deleteMany({ userId: req.userId });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

export default router;
