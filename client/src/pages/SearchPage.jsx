import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import { apiRequest } from '../services/api';
import { SearchBar } from '../components/SearchBar';
import { MovieGrid } from '../components/MovieGrid';
import { LoadingSkeleton } from '../components/LoadingSkeleton';
import { EmptyState } from '../components/EmptyState';
import { ErrorState } from '../components/ErrorState';

export function SearchPage() {
  const [searchParams] = useSearchParams();
  const query = (searchParams.get('q') || '').trim();

  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  async function runSearch() {
    if (!query) {
      setResults([]);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await apiRequest(`/api/media/search?q=${encodeURIComponent(query)}`);
      setResults(data.results || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    runSearch();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query]);

  return (
    <div className="space-y-6">
      <div className="md:hidden">
        <SearchBar />
      </div>

      {!query ? (
        <EmptyState
          icon={Search}
          title="Search CineVerse"
          description="Find movies and TV shows by title."
        />
      ) : loading ? (
        <div className="space-y-4">
          <div className="h-5 w-48 animate-pulse rounded bg-[#181818]" />
          <LoadingSkeleton count={12} />
        </div>
      ) : error ? (
        <ErrorState title="Search failed" message={error} onRetry={runSearch} />
      ) : results.length === 0 ? (
        <EmptyState
          icon={Search}
          title={`No results for "${query}"`}
          description="Check the spelling or try searching for a different title."
        />
      ) : (
        <div className="space-y-4">
          <h1 className="text-lg font-semibold text-[#f1f1f1]">
            Results for &ldquo;{query}&rdquo;
          </h1>
          <MovieGrid items={results} showMediaType />
        </div>
      )}
    </div>
  );
}
