import { Heart } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { upsertWatchlistItem } from '../store/slices/watchlistSlice';
import { showToast } from '../store/slices/uiSlice';

export function FavouriteButton({ item, mediaType, className = '' }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector((state) => state.auth.user);
  const watchlistItems = useSelector((state) => state.watchlist.items);

  const tmdbId = Number(item?.tmdbId || item?.id);
  const existing = watchlistItems.find(
    (entry) => entry.tmdbId === tmdbId && entry.mediaType === mediaType
  );
  const isFav = Boolean(existing?.isFavourite);

  async function handleToggle(e) {
    e.preventDefault();
    e.stopPropagation();

    if (!user) {
      dispatch(showToast({ message: 'Sign in to mark favourites' }));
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
          inWatchlist: existing ? existing.inWatchlist : false,
          isFavourite: !isFav,
        })
      ).unwrap();

      dispatch(
        showToast({
          message: !isFav ? `Added "${title}" to Favourites` : `Removed "${title}" from Favourites`,
        })
      );
    } catch (err) {
      dispatch(showToast({ message: err || 'Failed to update Favourites', type: 'error' }));
    }
  }

  return (
    <button
      type="button"
      onClick={handleToggle}
      className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition ${
        isFav
          ? 'border-[#f2542d]/60 bg-[#f2542d]/15 text-[#f2542d] hover:bg-[#f2542d]/25'
          : 'border-[#333333] bg-[#181818] text-[#f1f1f1] hover:bg-[#242424]'
      } ${className}`}
    >
      <Heart className={`h-4 w-4 ${isFav ? 'fill-current' : ''}`} />
      <span>{isFav ? 'Favourited' : 'Favourite'}</span>
    </button>
  );
}
