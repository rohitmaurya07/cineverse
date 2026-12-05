import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, Play, Star, Youtube } from 'lucide-react';
import {
  formatRuntime,
  getBackdropUrl,
  getMediaDate,
  getMediaTitle,
  getPosterUrl,
  getProfileUrl,
} from '../utils/tmdb';
import { WatchlistButton } from './WatchlistButton';
import { FavouriteButton } from './FavouriteButton';
import { ContentRow } from './ContentRow';

export function MediaDetailsView({
  details,
  mediaType,
  availability,
  youtubeTrailerId,
  children,
}) {
  const [showTrailer, setShowTrailer] = useState(false);

  const title = getMediaTitle(details);
  const originalTitle = details.original_title || details.original_name;
  const releaseDate = getMediaDate(details);
  const backdrop = getBackdropUrl(details.backdrop_path, 'w1280');
  const poster = getPosterUrl(details.poster_path, 'w500');
  const runtime =
    mediaType === 'movie'
      ? details.runtime
      : details.episode_run_time?.[0] || details.last_episode_to_air?.runtime;

  const tmdbTrailer = (details.videos?.results || []).find(
    (v) => v.site === 'YouTube' && (v.type === 'Trailer' || v.type === 'Teaser')
  );
  const trailerKey = tmdbTrailer?.key || youtubeTrailerId || null;

  const director =
    mediaType === 'movie'
      ? (details.credits?.crew || []).find((c) => c.job === 'Director')?.name
      : (details.created_by || []).map((c) => c.name).join(', ');

  const cast = (details.credits?.cast || []).slice(0, 12);
  const languages = (details.spoken_languages || []).map((l) => l.english_name || l.name).filter(Boolean);
  const production = (details.production_companies || []).map((p) => p.name).filter(Boolean);
  const similar = details.similar?.results || [];
  const recommendations = details.recommendations?.results || [];
  const watchPath = mediaType === 'tv' ? `/watch/tv/${details.id}/1/1` : `/watch/movie/${details.id}`;

  return (
    <div className="space-y-8">
      {/* Backdrop header */}
      <div className="relative overflow-hidden rounded-xl border border-[#222222] bg-[#141414]">
        {backdrop && (
          <div className="relative h-56 w-full sm:h-72 md:h-80">
            <img
              src={backdrop}
              alt={title}
              className="h-full w-full object-cover opacity-55"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#141414] via-[#141414]/60 to-transparent" />
          </div>
        )}

        <div className={`relative flex flex-col gap-6 p-4 sm:p-6 md:flex-row ${backdrop ? '-mt-24 sm:-mt-28' : ''}`}>
          <div className="w-36 shrink-0 overflow-hidden rounded-lg border border-[#2a2a2a] bg-[#181818] shadow-xl sm:w-44">
            {poster ? (
              <img src={poster} alt={title} className="aspect-[2/3] w-full object-cover" />
            ) : (
              <div className="flex aspect-[2/3] items-center justify-center text-xs text-[#777777]">
                No Poster
              </div>
            )}
          </div>

          <div className="min-w-0 flex-1 space-y-3 pt-1">
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-[#f1f1f1] sm:text-3xl">
                {title}
              </h1>
              {originalTitle && originalTitle !== title && (
                <p className="mt-0.5 text-sm text-[#aaaaaa]">{originalTitle}</p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[#cccccc] sm:text-sm">
              {releaseDate && <span>{releaseDate}</span>}
              {runtime > 0 && <span>{formatRuntime(runtime)}</span>}
              {details.vote_average > 0 && (
                <span className="inline-flex items-center gap-1 font-medium text-white">
                  <Star className="h-4 w-4 fill-[#f2542d] text-[#f2542d]" />
                  {details.vote_average.toFixed(1)}
                  <span className="text-xs text-[#888888]">TMDB</span>
                </span>
              )}
              {details.external_ids?.imdb_id && (
                <a
                  href={`https://www.imdb.com/title/${details.external_ids.imdb_id}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-xs text-[#aaaaaa] hover:text-white"
                >
                  IMDb
                  <ExternalLink className="h-3 w-3" />
                </a>
              )}
            </div>

            {details.genres?.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {details.genres.map((g) => (
                  <span
                    key={g.id}
                    className="rounded-full bg-[#222222] px-2.5 py-1 text-xs text-[#dddddd]"
                  >
                    {g.name}
                  </span>
                ))}
              </div>
            )}

            <p className="max-w-3xl text-sm leading-relaxed text-[#cccccc]">
              {details.overview || 'No overview available.'}
            </p>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <Link
                to={watchPath}
                className="inline-flex items-center gap-2 rounded-full bg-[#f2542d] px-5 py-2 text-sm font-semibold text-white transition hover:bg-[#e04822]"
              >
                <Play className="h-4 w-4 fill-current" />
                Watch Now
              </Link>

              <WatchlistButton item={details} mediaType={mediaType} />
              <FavouriteButton item={details} mediaType={mediaType} />

              {trailerKey && (
                <button
                  type="button"
                  onClick={() => setShowTrailer((prev) => !prev)}
                  className="inline-flex items-center gap-2 rounded-full border border-[#333333] bg-[#181818] px-4 py-2 text-sm font-medium text-[#f1f1f1] transition hover:bg-[#242424]"
                >
                  <Youtube className="h-4 w-4 text-[#f2542d]" />
                  {showTrailer ? 'Hide Trailer' : 'Trailer'}
                </button>
              )}
            </div>
          </div>
        </div>

        {showTrailer && trailerKey && (
          <div className="border-t border-[#222222] p-4 sm:p-6">
            <div className="aspect-video w-full max-w-4xl overflow-hidden rounded-xl bg-black">
              <iframe
                src={`https://www.youtube.com/embed/${trailerKey}?autoplay=1`}
                title={`${title} Trailer`}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="h-full w-full"
              />
            </div>
          </div>
        )}
      </div>

      {/* Metadata grid */}
      <div className="grid gap-4 rounded-xl border border-[#222222] bg-[#141414] p-4 text-sm sm:grid-cols-3 sm:p-5">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-[#888888]">
            {mediaType === 'tv' ? 'Created By' : 'Director'}
          </p>
          <p className="mt-1 text-[#f1f1f1]">{director || 'Not listed'}</p>
        </div>
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-[#888888]">
            Languages
          </p>
          <p className="mt-1 text-[#f1f1f1]">
            {languages.length > 0 ? languages.join(', ') : 'Not listed'}
          </p>
        </div>
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-[#888888]">
            Production
          </p>
          <p className="mt-1 text-[#f1f1f1]">
            {production.length > 0 ? production.slice(0, 3).join(', ') : 'Not listed'}
          </p>
        </div>
      </div>

      {/* Watchmode streaming availability */}
      {availability?.sources?.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-base font-semibold text-[#f1f1f1] sm:text-lg">
            Where to Watch
          </h2>
          <div className="flex flex-wrap gap-2">
            {availability.sources.slice(0, 10).map((src, idx) => (
              <a
                key={`${src.source_id}-${idx}`}
                href={src.web_url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-lg border border-[#2a2a2a] bg-[#181818] px-3 py-2 text-xs text-[#f1f1f1] transition hover:border-[#f2542d]/60 hover:bg-[#222222]"
              >
                <span className="font-medium">{src.name}</span>
                {src.type && <span className="text-[#888888]">• {src.type}</span>}
                <ExternalLink className="h-3 w-3 text-[#aaaaaa]" />
              </a>
            ))}
          </div>
        </section>
      )}

      {/* TV seasons / episodes slot */}
      {children}

      {/* Cast */}
      {cast.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-base font-semibold text-[#f1f1f1] sm:text-lg">Cast</h2>
          <div className="no-scrollbar flex gap-3 overflow-x-auto pb-1">
            {cast.map((person) => {
              const avatar = getProfileUrl(person.profile_path);
              return (
                <div key={person.cast_id || person.credit_id || person.id} className="w-24 shrink-0">
                  <div className="aspect-square w-24 overflow-hidden rounded-lg bg-[#181818]">
                    {avatar ? (
                      <img
                        src={avatar}
                        alt={person.name}
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-xs text-[#666666]">
                        {person.name?.charAt(0)}
                      </div>
                    )}
                  </div>
                  <p className="mt-1.5 line-clamp-1 text-xs font-medium text-[#f1f1f1]">
                    {person.name}
                  </p>
                  {person.character && (
                    <p className="line-clamp-1 text-[11px] text-[#888888]">{person.character}</p>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {similar.length > 0 && (
        <ContentRow
          title={mediaType === 'tv' ? 'Similar TV Shows' : 'Similar Movies'}
          items={similar}
          mediaType={mediaType}
        />
      )}

      {recommendations.length > 0 && (
        <ContentRow
          title="Recommended"
          items={recommendations}
          mediaType={mediaType}
        />
      )}
    </div>
  );
}
