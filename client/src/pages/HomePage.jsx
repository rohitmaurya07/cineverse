import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { apiRequest } from '../services/api';
import { deleteHistoryItem } from '../store/slices/historySlice';
import { ContentRow } from '../components/ContentRow';
import { ContinueWatchingCard } from '../components/ContinueWatchingCard';
import { LoadingSkeleton } from '../components/LoadingSkeleton';
import { ErrorState } from '../components/ErrorState';

export function HomePage() {
  const dispatch = useDispatch();
  const user = useSelector((state) => state.auth.user);
  const historyItems = useSelector((state) => state.history.items);
  const watchlistItems = useSelector((state) => state.watchlist.items);

  const [sections, setSections] = useState(null);
  const [recommended, setRecommended] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const continueWatching = historyItems.filter(
    (entry) => !entry.completed && entry.currentPosition > 0
  );

  async function loadHome() {
    setLoading(true);
    setError(null);
    try {
      const data = await apiRequest('/api/media/home');
      setSections(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadHome();
  }, []);

  // Derive "Recommended For You" from the user's top watchlist or history item via TMDB recommendations
  useEffect(() => {
    const seed = watchlistItems[0] || historyItems[0];
    if (!seed) {
      setRecommended([]);
      return;
    }

    let cancelled = false;
    apiRequest(`/api/media/${seed.mediaType}/${seed.tmdbId}`)
      .then((details) => {
        if (!cancelled) {
          setRecommended(details?.recommendations?.results || details?.similar?.results || []);
        }
      })
      .catch(() => {
        if (!cancelled) setRecommended([]);
      });

    return () => {
      cancelled = true;
    };
  }, [watchlistItems, historyItems]);

  if (loading) {
    return (
      <div className="space-y-8">
        {[1, 2, 3, 4].map((row) => (
          <div key={row} className="space-y-3">
            <div className="h-5 w-40 animate-pulse rounded bg-[#181818]" />
            <LoadingSkeleton variant="row" count={8} />
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return <ErrorState title="Unable to load CineVerse home" message={error} onRetry={loadHome} />;
  }

  const fallbackRecommended =
    recommended.length > 0
      ? recommended
      : [...(sections?.trendingMovies || []).slice(0, 6), ...(sections?.trendingTv || []).slice(0, 6)];

  return (
    <div className="space-y-8">
      {user && continueWatching.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-base font-semibold text-[#f1f1f1] sm:text-lg">
            Continue Watching
          </h2>
          <div className="no-scrollbar flex gap-3 overflow-x-auto pb-1">
            {continueWatching.map((entry) => (
              <ContinueWatchingCard
                key={entry._id}
                entry={entry}
                onRemove={(id) => dispatch(deleteHistoryItem(id))}
              />
            ))}
          </div>
        </section>
      )}

      <ContentRow
        title="Trending Movies"
        items={sections?.trendingMovies}
        mediaType="movie"
        seeAllTo="/movies?category=trending"
      />

      <ContentRow
        title="Popular Movies"
        items={sections?.popularMovies}
        mediaType="movie"
        seeAllTo="/movies?category=popular"
      />

      <ContentRow
        title="Trending TV Shows"
        items={sections?.trendingTv}
        mediaType="tv"
        seeAllTo="/tv?category=trending"
      />

      <ContentRow
        title="Popular TV Shows"
        items={sections?.popularTv}
        mediaType="tv"
        seeAllTo="/tv?category=popular"
      />

      <ContentRow
        title="Recently Released"
        items={sections?.recentlyReleased}
        mediaType="movie"
        seeAllTo="/movies?category=now_playing"
      />

      <ContentRow
        title="Top Rated"
        items={sections?.topRated}
        mediaType="movie"
        seeAllTo="/movies?category=top_rated"
      />

      <ContentRow
        title="Recommended For You"
        items={fallbackRecommended}
        showMediaType
      />
    </div>
  );
}
