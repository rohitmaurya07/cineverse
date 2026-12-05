import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { Bookmark, Heart } from 'lucide-react';
import { MovieGrid } from '../components/MovieGrid';
import { EmptyState } from '../components/EmptyState';

export function WatchlistPage() {
  const user = useSelector((state) => state.auth.user);
  const { items, loading } = useSelector((state) => state.watchlist);

  const [tab, setTab] = useState('watchlist'); // 'watchlist' | 'favourites'
  const [typeFilter, setTypeFilter] = useState('all'); // 'all' | 'movie' | 'tv'

  if (!user) {
    return (
      <EmptyState
        icon={Bookmark}
        title="Sign in to view your Watchlist"
        description="Save movies and TV shows to watch later across devices."
        action={
          <Link
            to="/auth"
            className="inline-flex rounded-full bg-[#f2542d] px-5 py-2 text-sm font-semibold text-white hover:bg-[#e04822]"
          >
            Sign in
          </Link>
        }
      />
    );
  }

  const filtered = items.filter((item) => {
    const matchesTab = tab === 'favourites' ? item.isFavourite : item.inWatchlist;
    const matchesType = typeFilter === 'all' || item.mediaType === typeFilter;
    return matchesTab && matchesType;
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-xl font-semibold text-[#f1f1f1] sm:text-2xl">My Library</h1>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setTab('watchlist')}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition sm:text-sm ${
              tab === 'watchlist'
                ? 'bg-[#f1f1f1] text-[#0f0f0f]'
                : 'bg-[#181818] text-[#aaaaaa] hover:bg-[#242424]'
            }`}
          >
            <Bookmark className="h-3.5 w-3.5" />
            Watchlist
          </button>
          <button
            type="button"
            onClick={() => setTab('favourites')}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition sm:text-sm ${
              tab === 'favourites'
                ? 'bg-[#f1f1f1] text-[#0f0f0f]'
                : 'bg-[#181818] text-[#aaaaaa] hover:bg-[#242424]'
            }`}
          >
            <Heart className="h-3.5 w-3.5" />
            Favourites
          </button>

          <span className="mx-1 h-4 w-px bg-[#2a2a2a]" />

          {[
            { id: 'all', label: 'All' },
            { id: 'movie', label: 'Movies' },
            { id: 'tv', label: 'TV Shows' },
          ].map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setTypeFilter(f.id)}
              className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
                typeFilter === f.id
                  ? 'bg-[#f2542d] text-white'
                  : 'bg-[#181818] text-[#aaaaaa] hover:bg-[#242424]'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <p className="text-sm text-[#aaaaaa]">Loading your library...</p>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={tab === 'favourites' ? Heart : Bookmark}
          title={tab === 'favourites' ? 'No favourites yet' : 'Your watchlist is empty'}
          description="Browse movies and TV shows to add them here."
        />
      ) : (
        <MovieGrid items={filtered} showMediaType />
      )}
    </div>
  );
}
