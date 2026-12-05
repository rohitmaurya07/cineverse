import { Router } from 'express';
import { getHomeSections, tmdbFetch } from '../services/tmdb.js';
import { getStreamingAvailability } from '../services/watchmode.js';
import { searchOfficialTrailer } from '../services/youtube.js';

const router = Router();

router.get('/home', async (_req, res, next) => {
  try {
    const sections = await getHomeSections();
    res.json(sections);
  } catch (err) {
    next(err);
  }
});

router.get('/trending', async (req, res, next) => {
  try {
    const type = ['all', 'movie', 'tv'].includes(req.query.type) ? req.query.type : 'all';
    const window = req.query.window === 'day' ? 'day' : 'week';
    const page = Number(req.query.page) || 1;
    const data = await tmdbFetch(`/trending/${type}/${window}`, { page });
    res.json(data);
  } catch (err) {
    next(err);
  }
});

router.get('/discover/:mediaType', async (req, res, next) => {
  try {
    const mediaType = req.params.mediaType === 'tv' ? 'tv' : 'movie';
    const {
      category = 'popular',
      page = 1,
      genre,
      language,
      year,
      sortBy = 'popularity.desc',
    } = req.query;

    const hasFilters = Boolean(genre || language || year || (sortBy && sortBy !== 'popularity.desc'));

    if (!hasFilters && ['popular', 'top_rated', 'now_playing', 'upcoming', 'on_the_air', 'airing_today'].includes(category)) {
      const endpointMap = {
        movie: {
          popular: '/movie/popular',
          top_rated: '/movie/top_rated',
          now_playing: '/movie/now_playing',
          upcoming: '/movie/upcoming',
        },
        tv: {
          popular: '/tv/popular',
          top_rated: '/tv/top_rated',
          now_playing: '/tv/on_the_air',
          on_the_air: '/tv/on_the_air',
          airing_today: '/tv/airing_today',
        },
      };
      const path = endpointMap[mediaType][category] || `/${mediaType}/popular`;
      const data = await tmdbFetch(path, { page });
      return res.json(data);
    }

    if (!hasFilters && category === 'trending') {
      const data = await tmdbFetch(`/trending/${mediaType}/week`, { page });
      return res.json(data);
    }

    const params = {
      page,
      sort_by: sortBy,
      with_genres: genre || undefined,
      with_original_language: language || undefined,
    };

    if (year) {
      if (mediaType === 'movie') {
        params.primary_release_year = year;
      } else {
        params.first_air_date_year = year;
      }
    }

    if (category === 'top_rated') {
      params['vote_count.gte'] = 200;
      if (!req.query.sortBy) params.sort_by = 'vote_average.desc';
    } else if (category === 'now_playing') {
      if (!req.query.sortBy) {
        params.sort_by = mediaType === 'movie' ? 'primary_release_date.desc' : 'first_air_date.desc';
      }
    }

    const data = await tmdbFetch(`/discover/${mediaType}`, params);
    return res.json(data);
  } catch (err) {
    return next(err);
  }
});

router.get('/search', async (req, res, next) => {
  try {
    const query = String(req.query.q || '').trim();
    const page = Number(req.query.page) || 1;
    if (!query) {
      return res.json({ page: 1, results: [], total_pages: 0, total_results: 0 });
    }
    const data = await tmdbFetch('/search/multi', { query, page, include_adult: false });
    const filteredResults = (data.results || []).filter(
      (item) => item.media_type === 'movie' || item.media_type === 'tv'
    );
    return res.json({ ...data, results: filteredResults });
  } catch (err) {
    return next(err);
  }
});

router.get('/genres/:mediaType', async (req, res, next) => {
  try {
    const mediaType = req.params.mediaType === 'tv' ? 'tv' : 'movie';
    const data = await tmdbFetch(`/genre/${mediaType}/list`, {}, 24 * 60 * 60 * 1000);
    res.json(data);
  } catch (err) {
    next(err);
  }
});

router.get('/languages', async (_req, res, next) => {
  try {
    const data = await tmdbFetch('/configuration/languages', {}, 24 * 60 * 60 * 1000);
    res.json(data);
  } catch (err) {
    next(err);
  }
});

router.get('/:mediaType/:id', async (req, res, next) => {
  try {
    const mediaType = req.params.mediaType === 'tv' ? 'tv' : 'movie';
    const { id } = req.params;
    const details = await tmdbFetch(`/${mediaType}/${id}`, {
      append_to_response: 'credits,videos,similar,recommendations,external_ids',
    });
    res.json(details);
  } catch (err) {
    next(err);
  }
});

router.get('/tv/:id/season/:seasonNumber', async (req, res, next) => {
  try {
    const { id, seasonNumber } = req.params;
    const data = await tmdbFetch(`/tv/${id}/season/${seasonNumber}`);
    res.json(data);
  } catch (err) {
    next(err);
  }
});

router.get('/:mediaType/:id/availability', async (req, res, next) => {
  try {
    const mediaType = req.params.mediaType === 'tv' ? 'tv' : 'movie';
    const data = await getStreamingAvailability(req.params.id, mediaType);
    res.json(data);
  } catch (err) {
    next(err);
  }
});

router.get('/:mediaType/:id/trailer', async (req, res, next) => {
  try {
    const mediaType = req.params.mediaType === 'tv' ? 'tv' : 'movie';
    const title = String(req.query.title || '');
    const year = String(req.query.year || '');
    const data = await searchOfficialTrailer(title, year, mediaType);
    res.json(data);
  } catch (err) {
    next(err);
  }
});

export default router;
