import { Clock, Film, Trash2, Tv, X } from 'lucide-react';
import { getMediaTitle, getMediaType, getPosterUrl, getReleaseYear } from '../utils/tmdb';

export function SearchSuggestions({
  query,
  suggestions,
  loading,
  activeIndex,
  searchHistory,
  onSelectSuggestion,
  onSelectHistory,
  onRemoveHistoryItem,
  onClearHistory,
}) {
  const showHistory = !query.trim() && searchHistory.length > 0;
  const showResults = query.trim().length > 0;

  if (!showHistory && !showResults) return null;

  return (
    <div className="absolute left-0 right-0 top-full z-50 mt-1.5 overflow-hidden rounded-xl border border-[#2a2a2a] bg-[#181818] shadow-2xl">
      {showHistory && (
        <div>
          <div className="flex items-center justify-between border-b border-[#242424] px-3.5 py-2 text-xs text-[#aaaaaa]">
            <span>Recent searches</span>
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={onClearHistory}
              className="inline-flex items-center gap-1 text-xs text-[#aaaaaa] hover:text-white"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear all
            </button>
          </div>
          <ul className="max-h-72 overflow-y-auto py-1">
            {searchHistory.map((term, index) => (
              <li
                key={term}
                className={`flex items-center justify-between px-3.5 py-2 text-sm ${
                  activeIndex === index ? 'bg-[#262626]' : 'hover:bg-[#222222]'
                }`}
              >
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => onSelectHistory(term)}
                  className="flex flex-1 items-center gap-2.5 text-left text-[#f1f1f1]"
                >
                  <Clock className="h-4 w-4 shrink-0 text-[#aaaaaa]" />
                  <span className="truncate">{term}</span>
                </button>
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => onRemoveHistoryItem(term)}
                  className="ml-2 rounded p-1 text-[#aaaaaa] hover:bg-[#303030] hover:text-white"
                  aria-label={`Remove ${term} from search history`}
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {showResults && (
        <div>
          {loading ? (
            <div className="space-y-2 p-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex animate-pulse items-center gap-3">
                  <div className="h-12 w-8 rounded bg-[#242424]" />
                  <div className="flex-1 space-y-1.5">
                    <div className="h-3.5 w-2/3 rounded bg-[#242424]" />
                    <div className="h-3 w-1/3 rounded bg-[#242424]" />
                  </div>
                </div>
              ))}
            </div>
          ) : suggestions.length === 0 ? (
            <div className="px-4 py-5 text-center text-sm text-[#aaaaaa]">
              No matches found for &ldquo;{query}&rdquo;
            </div>
          ) : (
            <ul className="max-h-80 overflow-y-auto py-1">
              {suggestions.map((item, index) => {
                const mediaType = getMediaType(item);
                const title = getMediaTitle(item);
                const year = getReleaseYear(item);
                const poster = getPosterUrl(item.poster_path, 'w92');

                return (
                  <li key={`${mediaType}-${item.id}`}>
                    <button
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => onSelectSuggestion(item)}
                      className={`flex w-full items-center gap-3 px-3.5 py-2 text-left transition ${
                        activeIndex === index ? 'bg-[#262626]' : 'hover:bg-[#222222]'
                      }`}
                    >
                      {poster ? (
                        <img
                          src={poster}
                          alt={title}
                          className="h-12 w-8 shrink-0 rounded object-cover bg-[#242424]"
                          loading="lazy"
                        />
                      ) : (
                        <div className="flex h-12 w-8 shrink-0 items-center justify-center rounded bg-[#242424] text-[#777777]">
                          {mediaType === 'tv' ? <Tv className="h-4 w-4" /> : <Film className="h-4 w-4" />}
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-[#f1f1f1]">{title}</p>
                        <p className="mt-0.5 flex items-center gap-2 text-xs text-[#aaaaaa]">
                          <span className="uppercase">{mediaType === 'tv' ? 'TV Show' : 'Movie'}</span>
                          {year && <span>• {year}</span>}
                        </p>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
