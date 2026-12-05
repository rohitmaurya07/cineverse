import { useEffect, useState } from 'react';
import { apiRequest } from '../services/api';
import { MovieGrid } from '../components/MovieGrid';
import { LoadingSkeleton } from '../components/LoadingSkeleton';
import { ErrorState } from '../components/ErrorState';

export function TrendingPage() {
  const [windowRange, setWindowRange] = useState('week');
  const [mediaFilter, setMediaFilter] = useState('all');
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  async function loadTrending() {
    setLoading(true);
    setError(null);
    try {
      const data = await apiRequest(`/api/media/trending?type=${mediaFilter}&window=${windowRange}`);
      setItems((data.results || []).filter((i) => i.media_type !== 'person'));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadTrending();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [windowRange, mediaFilter]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-xl font-semibold text-[#f1f1f1] sm:text-2xl">Trending</h1>

        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: 'all', label: 'All' },
            { id: 'movie', label: 'Movies' },
            { id: 'tv', label: 'TV Shows' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setMediaFilter(t.id)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition sm:text-sm ${
                mediaFilter === t.id
                  ? 'bg-[#f1f1f1] text-[#0f0f0f]'
                  : 'bg-[#181818] text-[#aaaaaa] hover:bg-[#242424] hover:text-white'
              }`}
            >
              {t.label}
            </button>
          ))}

          <span className="mx-1 h-4 w-px bg-[#2a2a2a]" />

          {[
            { id: 'day', label: 'Today' },
            { id: 'week', label: 'This Week' },
          ].map((w) => (
            <button
              key={w.id}
              type="button"
              onClick={() => setWindowRange(w.id)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition sm:text-sm ${
                windowRange === w.id
                  ? 'bg-[#f2542d] text-white'
                  : 'bg-[#181818] text-[#aaaaaa] hover:bg-[#242424] hover:text-white'
              }`}
            >
              {w.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <LoadingSkeleton count={18} />
      ) : error ? (
        <ErrorState title="Failed to load trending" message={error} onRetry={loadTrending} />
      ) : (
        <MovieGrid items={items} showMediaType />
      )}
    </div>
  );
}
