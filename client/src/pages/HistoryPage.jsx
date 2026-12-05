import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { CheckCircle2, History, Play, Trash2 } from 'lucide-react';
import { clearAllHistory, deleteHistoryItem } from '../store/slices/historySlice';
import { EmptyState } from '../components/EmptyState';
import { formatSeconds, getPosterUrl } from '../utils/tmdb';

export function HistoryPage() {
  const dispatch = useDispatch();
  const user = useSelector((state) => state.auth.user);
  const { items, loading } = useSelector((state) => state.history);

  if (!user) {
    return (
      <EmptyState
        icon={History}
        title="Sign in to view Watch History"
        description="Your playback progress and watched titles are saved to your account."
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

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-xl font-semibold text-[#f1f1f1] sm:text-2xl">Watch History</h1>
        {items.length > 0 && (
          <button
            type="button"
            onClick={() => dispatch(clearAllHistory())}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#333333] bg-[#181818] px-3.5 py-1.5 text-xs font-medium text-[#f2542d] hover:bg-[#222222]"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Clear all history
          </button>
        )}
      </div>

      {loading ? (
        <p className="text-sm text-[#aaaaaa]">Loading history...</p>
      ) : items.length === 0 ? (
        <EmptyState
          icon={History}
          title="No watch history yet"
          description="Titles you play will appear here so you can resume anytime."
        />
      ) : (
        <div className="space-y-2.5">
          {items.map((entry) => {
            const watchUrl =
              entry.mediaType === 'tv'
                ? `/watch/tv/${entry.tmdbId}/${entry.season || 1}/${entry.episode || 1}`
                : `/watch/movie/${entry.tmdbId}`;
            const poster = getPosterUrl(entry.posterPath, 'w154');

            return (
              <div
                key={entry._id}
                className="flex items-center justify-between gap-3 rounded-xl border border-[#222222] bg-[#141414] p-3 transition hover:bg-[#191919]"
              >
                <Link to={watchUrl} className="flex min-w-0 flex-1 items-center gap-3.5">
                  <div className="h-16 w-11 shrink-0 overflow-hidden rounded bg-[#222222]">
                    {poster && (
                      <img src={poster} alt={entry.title} className="h-full w-full object-cover" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-[#f1f1f1]">{entry.title}</p>
                    <p className="mt-0.5 flex items-center gap-2 text-xs text-[#aaaaaa]">
                      <span className="uppercase">{entry.mediaType}</span>
                      {entry.mediaType === 'tv' && (
                        <span>
                          • S{entry.season || 1} E{entry.episode || 1}
                        </span>
                      )}
                      {entry.currentPosition > 0 && (
                        <span>• {formatSeconds(entry.currentPosition)}</span>
                      )}
                      {entry.completed && (
                        <span className="inline-flex items-center gap-1 text-emerald-400">
                          • <CheckCircle2 className="h-3 w-3" /> Completed
                        </span>
                      )}
                    </p>
                  </div>
                </Link>

                <div className="flex items-center gap-1.5">
                  <Link
                    to={watchUrl}
                    className="rounded-full bg-[#222222] p-2 text-[#f1f1f1] hover:bg-[#f2542d]"
                    aria-label="Resume playback"
                  >
                    <Play className="h-4 w-4 fill-current" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => dispatch(deleteHistoryItem(entry._id))}
                    className="rounded-full p-2 text-[#aaaaaa] hover:bg-[#222222] hover:text-white"
                    aria-label="Remove history entry"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
