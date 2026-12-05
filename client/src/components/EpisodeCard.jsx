import { Link } from 'react-router-dom';
import { Play, Tv } from 'lucide-react';
import { formatRuntime, getBackdropUrl } from '../utils/tmdb';

export function EpisodeCard({ showId, seasonNumber, episode, isActive = false }) {
  const still = getBackdropUrl(episode.still_path, 'w500');
  const watchPath = `/watch/tv/${showId}/${seasonNumber}/${episode.episode_number}`;

  return (
    <Link
      to={watchPath}
      className={`group flex flex-col gap-3 rounded-xl border p-2.5 transition sm:flex-row ${
        isActive
          ? 'border-[#f2542d]/60 bg-[#1f1918]'
          : 'border-[#222222] bg-[#141414] hover:border-[#333333] hover:bg-[#1a1a1a]'
      }`}
    >
      <div className="relative aspect-video w-full shrink-0 overflow-hidden rounded-lg bg-[#222222] sm:w-44">
        {still ? (
          <img
            src={still}
            alt={episode.name}
            loading="lazy"
            className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-[#666666]">
            <Tv className="h-6 w-6" />
          </div>
        )}
        <div className="absolute inset-0 flex items-center justify-center bg-black/30 opacity-0 transition group-hover:opacity-100">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#f2542d] text-white">
            <Play className="h-4 w-4 fill-current" />
          </span>
        </div>
      </div>

      <div className="min-w-0 flex-1 py-0.5">
        <div className="flex items-center justify-between gap-2">
          <h4 className="line-clamp-1 text-sm font-medium text-[#f1f1f1]">
            {episode.episode_number}. {episode.name || `Episode ${episode.episode_number}`}
          </h4>
          {episode.runtime > 0 && (
            <span className="shrink-0 text-xs text-[#aaaaaa]">
              {formatRuntime(episode.runtime)}
            </span>
          )}
        </div>
        {episode.air_date && (
          <p className="mt-0.5 text-xs text-[#888888]">{episode.air_date}</p>
        )}
        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#aaaaaa]">
          {episode.overview || 'No episode description available.'}
        </p>
      </div>
    </Link>
  );
}
