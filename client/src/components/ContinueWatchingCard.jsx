import { Link } from 'react-router-dom';
import { Play, X } from 'lucide-react';
import { formatSeconds, getBackdropUrl, getPosterUrl } from '../utils/tmdb';

export function ContinueWatchingCard({ entry, onRemove }) {
  const watchUrl =
    entry.mediaType === 'tv'
      ? `/watch/tv/${entry.tmdbId}/${entry.season || 1}/${entry.episode || 1}`
      : `/watch/movie/${entry.tmdbId}`;

  const image = getBackdropUrl(entry.backdropPath, 'w780') || getPosterUrl(entry.posterPath, 'w500');
  const progress =
    entry.totalDuration > 0
      ? Math.min(100, Math.max(4, Math.round((entry.currentPosition / entry.totalDuration) * 100)))
      : 0;

  return (
    <div className="group relative w-[230px] shrink-0 sm:w-[260px]">
      <Link
        to={watchUrl}
        className="relative block aspect-video w-full overflow-hidden rounded-lg bg-[#181818]"
      >
        {image ? (
          <img
            src={image}
            alt={entry.title}
            loading="lazy"
            className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-[#181818] text-xs text-[#777777]">
            {entry.title}
          </div>
        )}

        <div className="absolute inset-0 flex items-center justify-center bg-black/30 opacity-0 transition group-hover:opacity-100">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#f2542d] text-white shadow">
            <Play className="h-4 w-4 fill-current" />
          </span>
        </div>

        <div className="absolute bottom-0 left-0 right-0 h-1 bg-[#333333]">
          <div className="h-full bg-[#f2542d]" style={{ width: `${progress}%` }} />
        </div>
      </Link>

      {onRemove && (
        <button
          type="button"
          onClick={() => onRemove(entry._id)}
          title="Remove from Continue Watching"
          aria-label="Remove from Continue Watching"
          className="absolute right-2 top-2 rounded-full bg-black/70 p-1 text-[#cccccc] opacity-0 transition hover:bg-black hover:text-white group-hover:opacity-100"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      )}

      <div className="mt-2">
        <Link to={watchUrl} className="line-clamp-1 text-sm font-medium text-[#f1f1f1] hover:text-white">
          {entry.title}
        </Link>
        <p className="mt-0.5 text-xs text-[#aaaaaa]">
          {entry.mediaType === 'tv'
            ? `S${entry.season || 1} E${entry.episode || 1}`
            : 'Movie'}
          {entry.currentPosition > 0 && ` • ${formatSeconds(entry.currentPosition)}`}
        </p>
      </div>
    </div>
  );
}
