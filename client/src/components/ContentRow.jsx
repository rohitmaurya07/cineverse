import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { MovieCard } from './MovieCard';

export function ContentRow({ title, items = [], mediaType, showMediaType = false, seeAllTo }) {
  const scrollerRef = useRef(null);

  if (!items || items.length === 0) return null;

  function scrollByAmount(direction) {
    if (!scrollerRef.current) return;
    const width = scrollerRef.current.clientWidth * 0.8;
    scrollerRef.current.scrollBy({
      left: direction === 'left' ? -width : width,
      behavior: 'smooth',
    });
  }

  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold text-[#f1f1f1] sm:text-lg">{title}</h2>
        <div className="flex items-center gap-2">
          {seeAllTo && (
            <Link
              to={seeAllTo}
              className="text-xs font-medium text-[#aaaaaa] transition hover:text-[#f2542d]"
            >
              View all
            </Link>
          )}
          <div className="hidden items-center gap-1 md:flex">
            <button
              type="button"
              onClick={() => scrollByAmount('left')}
              className="rounded-full bg-[#181818] p-1.5 text-[#aaaaaa] transition hover:bg-[#262626] hover:text-white"
              aria-label={`Scroll ${title} left`}
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollByAmount('right')}
              className="rounded-full bg-[#181818] p-1.5 text-[#aaaaaa] transition hover:bg-[#262626] hover:text-white"
              aria-label={`Scroll ${title} right`}
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      <div
        ref={scrollerRef}
        className="no-scrollbar flex gap-3 overflow-x-auto pb-1"
      >
        {items.map((item) => {
          const type = mediaType || item.mediaType || item.media_type;
          return (
            <div key={`${type || 'm'}-${item.tmdbId || item.id}`} className="w-[140px] shrink-0 sm:w-[165px]">
              <MovieCard item={item} mediaType={type} showMediaType={showMediaType} />
            </div>
          );
        })}
      </div>
    </section>
  );
}
