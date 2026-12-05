import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { PlayCircle } from 'lucide-react';
import { deleteHistoryItem } from '../store/slices/historySlice';
import { ContinueWatchingCard } from '../components/ContinueWatchingCard';
import { EmptyState } from '../components/EmptyState';

export function ContinueWatchingPage() {
  const dispatch = useDispatch();
  const user = useSelector((state) => state.auth.user);
  const items = useSelector((state) => state.history.items).filter(
    (entry) => !entry.completed && entry.currentPosition > 0
  );

  if (!user) {
    return (
      <EmptyState
        icon={PlayCircle}
        title="Sign in to Continue Watching"
        description="Resume playback right where you left off."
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
      <h1 className="text-xl font-semibold text-[#f1f1f1] sm:text-2xl">Continue Watching</h1>

      {items.length === 0 ? (
        <EmptyState
          icon={PlayCircle}
          title="Nothing in progress"
          description="Start watching a movie or episode to resume it here later."
        />
      ) : (
        <div className="flex flex-wrap gap-4">
          {items.map((entry) => (
            <ContinueWatchingCard
              key={entry._id}
              entry={entry}
              onRemove={(id) => dispatch(deleteHistoryItem(id))}
            />
          ))}
        </div>
      )}
    </div>
  );
}
