import { Bookmark, Check } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { upsertWatchlistItem } from '../store/slices/watchlistSlice';
import { showToast } from '../store/slices/uiSlice';

export function WatchlistButton({ item, mediaType, compact = false, className = '' }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector((state) => state.auth.user);
  const watchlistItems = useSelector((state) => state.watchlist.items);

  const tmdbId = Number(item?.tmdbId || item?.id);
  const existing = watchlistItems.find(
    (entry) => entry.tmdbId === tmdbId && entry.mediaType === mediaType
  );
  const isSaved = Boolean(existing?.inWatchlist);

  async function handleToggle(e) {
    e.preventDefault();
    e.stopPropagation();

    if (!user) {
      dispatch(showToast({ message: 'Sign in to save items to your Watchlist' }));
      navigate('/auth');
      return;
    }

    const title = item.title || item.name || 'Untitled';
    const releaseYear = (item.release_date || item.first_air_date || item.releaseYear || '').slice(0, 4);

    try {
      await dispatch(
        upsertWatchlistItem({
          tmdbId,
          mediaType,
          title,
          posterPath: item.poster_path || item.posterPath || '',
          releaseYear,
          rating: Number(item.vote_average ?? item.rating ?? 0),
          inWatchlist: !isSaved,
          isFavourite: existing?.isFavourite || false,
        })
      ).unwrap();

      dispatch(
        showToast({
          message: !isSaved ? `Added "${title}" to Watchlist` : `Removed "${title}" from Watchlist`,
        })
      );
    } catch (err) {
      dispatch(showToast({ message: err || 'Failed to update Watchlist', type: 'error' }));
    }
  }

  if (compact) {
    return (
      <button
        type="button"
        onClick={handleToggle}
        title={isSaved ? 'Remove from Watchlist' : 'Add to Watchlist'}
        aria-label={isSaved ? 'Remove from Watchlist' : 'Add to Watchlist'}
        className={`flex h-8 w-8 items-center justify-center rounded-full border transition ${
          isSaved
            ? 'border-[#f2542d] bg-[#f2542d] text-white'
            : 'border-white/20 bg-black/75 text-white hover:bg-[#222222]'
        } ${className}`}
      >
        {isSaved ? <Check className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleToggle}
      className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition ${
        isSaved
          ? 'border-[#f2542d]/60 bg-[#f2542d]/15 text-[#f2542d] hover:bg-[#f2542d]/25'
          : 'border-[#333333] bg-[#181818] text-[#f1f1f1] hover:bg-[#242424]'
      } ${className}`}
    >
      {isSaved ? <Check className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
      <span>{isSaved ? 'In Watchlist' : 'Watchlist'}</span>
    </button>
  );
}
