import { Router } from 'express';
import { WatchlistItem } from '../models/WatchlistItem.js';
import { requireAuth } from '../middleware/auth.js';
import { requireDatabase } from '../middleware/requireDb.js';

const router = Router();

router.use(requireDatabase, requireAuth);

router.get('/', async (req, res, next) => {
  try {
    const items = await WatchlistItem.find({ userId: req.userId }).sort({ updatedAt: -1 });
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
      releaseYear = '',
      rating = 0,
      inWatchlist = true,
      isFavourite = false,
    } = req.body || {};

    if (!tmdbId || !['movie', 'tv'].includes(mediaType) || !title) {
      return res.status(400).json({ error: 'tmdbId, valid mediaType, and title are required' });
    }

    const existing = await WatchlistItem.findOne({
      userId: req.userId,
      tmdbId: Number(tmdbId),
      mediaType,
    });

    if (existing) {
      if (typeof req.body.inWatchlist === 'boolean') existing.inWatchlist = req.body.inWatchlist;
      if (typeof req.body.isFavourite === 'boolean') existing.isFavourite = req.body.isFavourite;
      existing.title = title;
      existing.posterPath = posterPath;
      existing.releaseYear = releaseYear;
      existing.rating = rating;

      if (!existing.inWatchlist && !existing.isFavourite) {
        await existing.deleteOne();
        return res.json({ item: null, removed: true });
      }

      await existing.save();
      return res.json({ item: existing });
    }

    const item = await WatchlistItem.create({
      userId: req.userId,
      tmdbId: Number(tmdbId),
      mediaType,
      title,
      posterPath,
      releaseYear,
      rating,
      inWatchlist: Boolean(inWatchlist),
      isFavourite: Boolean(isFavourite),
    });

    return res.status(201).json({ item });
  } catch (err) {
    return next(err);
  }
});

router.patch('/:mediaType/:tmdbId', async (req, res, next) => {
  try {
    const mediaType = req.params.mediaType === 'tv' ? 'tv' : 'movie';
    const tmdbId = Number(req.params.tmdbId);

    const item = await WatchlistItem.findOne({
      userId: req.userId,
      tmdbId,
      mediaType,
    });

    if (!item) {
      return res.status(404).json({ error: 'Item not found' });
    }

    if (typeof req.body.inWatchlist === 'boolean') item.inWatchlist = req.body.inWatchlist;
    if (typeof req.body.isFavourite === 'boolean') item.isFavourite = req.body.isFavourite;

    if (!item.inWatchlist && !item.isFavourite) {
      await item.deleteOne();
      return res.json({ item: null, removed: true });
    }

    await item.save();
    return res.json({ item });
  } catch (err) {
    return next(err);
  }
});

router.delete('/:mediaType/:tmdbId', async (req, res, next) => {
  try {
    const mediaType = req.params.mediaType === 'tv' ? 'tv' : 'movie';
    const tmdbId = Number(req.params.tmdbId);

    await WatchlistItem.deleteOne({
      userId: req.userId,
      tmdbId,
      mediaType,
    });

    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

export default router;
