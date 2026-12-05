import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { apiRequest } from '../services/api';
import { MovieGrid } from '../components/MovieGrid';
import { GenreFilter } from '../components/GenreFilter';
import { LanguageFilter } from '../components/LanguageFilter';
import { SortDropdown } from '../components/SortDropdown';
import { LoadingSkeleton } from '../components/LoadingSkeleton';
import { EmptyState } from '../components/EmptyState';
import { ErrorState } from '../components/ErrorState';

const CATEGORY_TABS = [
  { id: 'popular', label: 'Popular' },
  { id: 'trending', label: 'Trending' },
  { id: 'top_rated', label: 'Top Rated' },
  { id: 'now_playing', label: 'Latest Releases' },
];

export function CatalogPage({ mediaType = 'movie' }) {
  const [searchParams, setSearchParams] = useSearchParams();

  const category = searchParams.get('category') || 'popular';
  const genre = searchParams.get('genre') || '';
  const language = searchParams.get('language') || '';
  const year = searchParams.get('year') || '';
  const sortBy = searchParams.get('sortBy') || 'popularity.desc';
  const page = Math.max(1, Number(searchParams.get('page')) || 1);

  const [items, setItems] = useState([]);
  const [totalPages, setTotalPages] = useState(1);
  const [genres, setGenres] = useState([]);
  const [languages, setLanguages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 45 }, (_, i) => String(currentYear - i));

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      apiRequest(`/api/media/genres/${mediaType}`),
      apiRequest('/api/media/languages'),
    ])
      .then(([genreRes, langRes]) => {
        if (!cancelled) {
          setGenres(genreRes.genres || []);
          setLanguages(Array.isArray(langRes) ? langRes : []);
        }
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [mediaType]);

  async function loadCatalog() {
    setLoading(true);
    setError(null);
    try {
      const qs = new URLSearchParams({
        category,
        page: String(page),
        sortBy,
      });
      if (genre) qs.set('genre', genre);
      if (language) qs.set('language', language);
      if (year) qs.set('year', year);

      const data = await apiRequest(`/api/media/discover/${mediaType}?${qs.toString()}`);
      setItems(data.results || []);
      setTotalPages(Math.min(500, data.total_pages || 1));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadCatalog();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mediaType, category, genre, language, year, sortBy, page]);

  function updateParam(key, value) {
    const next = new URLSearchParams(searchParams);
    if (value) {
      next.set(key, value);
    } else {
      next.delete(key);
    }
    if (key !== 'page') next.set('page', '1');
    setSearchParams(next);
  }

  function resetFilters() {
    setSearchParams({ category: 'popular', page: '1' });
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-xl font-semibold text-[#f1f1f1] sm:text-2xl">
          {mediaType === 'tv' ? 'TV Shows' : 'Movies'}
        </h1>

        <div className="no-scrollbar flex items-center gap-2 overflow-x-auto">
          {CATEGORY_TABS.map((tab) => {
            const active = category === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => updateParam('category', tab.id)}
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-medium transition sm:text-sm ${
                  active
                    ? 'bg-[#f1f1f1] text-[#0f0f0f]'
                    : 'bg-[#181818] text-[#aaaaaa] hover:bg-[#242424] hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Compact filter bar */}
      <div className="flex flex-wrap items-center gap-2.5">
        <GenreFilter
          genres={genres}
          selectedGenre={genre}
          onChange={(val) => updateParam('genre', val)}
        />
        <LanguageFilter
          languages={languages}
          selectedLanguage={language}
          onChange={(val) => updateParam('language', val)}
        />
        <select
          value={year}
          onChange={(e) => updateParam('year', e.target.value)}
          aria-label="Filter by release year"
          className="h-9 rounded-lg border border-[#2c2c2c] bg-[#181818] px-3 text-sm text-[#f1f1f1] focus:border-[#f2542d] focus:outline-none"
        >
          <option value="">All Years</option>
          {years.map((y) => (
            <option key={y} value={y}>
              {y}
            </option>
          ))}
        </select>
        <SortDropdown
          value={sortBy}
          onChange={(val) => updateParam('sortBy', val)}
          mediaType={mediaType}
        />

        {(genre || language || year || sortBy !== 'popularity.desc') && (
          <button
            type="button"
            onClick={resetFilters}
            className="h-9 rounded-lg px-3 text-xs font-medium text-[#f2542d] hover:bg-[#181818]"
          >
            Reset
          </button>
        )}
      </div>

      {loading ? (
        <LoadingSkeleton count={18} />
      ) : error ? (
        <ErrorState title="Failed to load catalog" message={error} onRetry={loadCatalog} />
      ) : items.length === 0 ? (
        <EmptyState
          title="No titles match these filters"
          description="Try clearing a filter or selecting a different category."
        />
      ) : (
        <>
          <MovieGrid items={items} mediaType={mediaType} />

          <div className="flex items-center justify-center gap-3 pt-4">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => updateParam('page', String(page - 1))}
              className="inline-flex items-center gap-1 rounded-full border border-[#2c2c2c] bg-[#181818] px-4 py-2 text-sm text-[#f1f1f1] transition hover:bg-[#242424] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
              Prev
            </button>
            <span className="text-xs text-[#aaaaaa]">
              Page {page} of {totalPages}
            </span>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => updateParam('page', String(page + 1))}
              className="inline-flex items-center gap-1 rounded-full border border-[#2c2c2c] bg-[#181818] px-4 py-2 text-sm text-[#f1f1f1] transition hover:bg-[#242424] disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </>
      )}
    </div>
  );
}
