import { Link, useNavigate } from 'react-router-dom';
import { Film, Info, Play, Star, Tv } from 'lucide-react';
import { getMediaTitle, getMediaType, getPosterUrl, getReleaseYear } from '../utils/tmdb';
import { WatchlistButton } from './WatchlistButton';

export function MovieCard({ item, mediaType: explicitType, showMediaType = false }) {
  const navigate = useNavigate();
  const mediaType = explicitType || getMediaType(item);
  const tmdbId = item.tmdbId || item.id;
  const title = getMediaTitle(item);
  const year = item.releaseYear || getReleaseYear(item);
  const rating = Number(item.vote_average ?? item.rating ?? 0);
  const poster = getPosterUrl(item.poster_path || item.posterPath, 'w342');
  const detailPath = `/${mediaType}/${tmdbId}`;
  const watchPath = mediaType === 'tv' ? `/watch/tv/${tmdbId}/1/1` : `/watch/movie/${tmdbId}`;

  return (
    <div className="group flex flex-col">
      <Link
        to={detailPath}
        className="relative aspect-[2/3] w-full overflow-hidden rounded-lg bg-[#181818]"
      >
        {poster ? (
          <img
            src={poster}
            alt={title}
            loading="lazy"
            className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-[#666666]">
            {mediaType === 'tv' ? <Tv className="h-8 w-8" /> : <Film className="h-8 w-8" />}
            <span className="px-2 text-center text-xs">{title}</span>
          </div>
        )}

        {/* Subtle desktop hover quick-action overlay */}
        <div className="pointer-events-none absolute inset-0 hidden flex-col justify-between bg-gradient-to-t from-black/85 via-black/20 to-transparent p-2.5 opacity-0 transition-opacity duration-200 group-hover:opacity-100 md:flex">
          <div className="pointer-events-auto flex justify-end">
            <WatchlistButton item={item} mediaType={mediaType} compact />
          </div>

          <div className="pointer-events-auto flex items-center gap-1.5">
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                navigate(watchPath);
              }}
              className="flex flex-1 items-center justify-center gap-1 rounded-md bg-[#f2542d] py-1.5 text-xs font-semibold text-white transition hover:bg-[#e04822]"
            >
              <Play className="h-3.5 w-3.5 fill-current" />
              Play
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                navigate(detailPath);
              }}
              title="More Information"
              aria-label="More Information"
              className="flex h-7 w-7 items-center justify-center rounded-md bg-[#222222]/90 text-white transition hover:bg-[#333333]"
            >
              <Info className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </Link>

      <Link to={detailPath} className="mt-2 block">
        <h3 className="line-clamp-1 text-sm font-medium text-[#f1f1f1] transition group-hover:text-white">
          {title}
        </h3>
        <div className="mt-0.5 flex items-center gap-2 text-xs text-[#aaaaaa]">
          {year && <span>{year}</span>}
          {rating > 0 && (
            <span className="inline-flex items-center gap-0.5">
              <Star className="h-3 w-3 fill-[#f2542d] text-[#f2542d]" />
              {rating.toFixed(1)}
            </span>
          )}
          {showMediaType && (
            <span className="rounded bg-[#1f1f1f] px-1.5 py-0.5 text-[10px] uppercase tracking-wide text-[#cccccc]">
              {mediaType === 'tv' ? 'TV' : 'Movie'}
            </span>
          )}
        </div>
      </Link>
    </div>
  );
}
