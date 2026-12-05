import { MovieCard } from './MovieCard';

export function MovieGrid({ items = [], mediaType, showMediaType = false }) {
  return (
    <div className="grid grid-cols-2 gap-x-3 gap-y-5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
      {items.map((item) => {
        const type = mediaType || item.mediaType || item.media_type;
        const key = `${type || 'm'}-${item.tmdbId || item.id}`;
        return (
          <MovieCard
            key={key}
            item={item}
            mediaType={type}
            showMediaType={showMediaType}
          />
        );
      })}
    </div>
  );
}
