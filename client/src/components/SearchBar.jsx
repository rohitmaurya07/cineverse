import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Search, X } from 'lucide-react';
import { apiRequest } from '../services/api';
import {
  addSearchHistory,
  clearSearchHistory,
  removeSearchHistoryItem,
  setMobileSearchOpen,
} from '../store/slices/uiSlice';
import { getMediaType } from '../utils/tmdb';
import { SearchSuggestions } from './SearchSuggestions';

export function SearchBar({ autoFocus = false, onSubmitted }) {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const searchHistory = useSelector((state) => state.ui.searchHistory);

  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const containerRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (autoFocus && inputRef.current) {
      inputRef.current.focus();
    }
  }, [autoFocus]);

  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      setSuggestions([]);
      setLoading(false);
      return undefined;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const data = await apiRequest(`/api/media/search?q=${encodeURIComponent(trimmed)}`, {
          signal: controller.signal,
        });
        setSuggestions((data.results || []).slice(0, 7));
        setActiveIndex(-1);
      } catch (err) {
        if (err.name !== 'AbortError') {
          setSuggestions([]);
        }
      } finally {
        setLoading(false);
      }
    }, 300);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  useEffect(() => {
    function handleOutsideClick(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  function submitSearch(term) {
    const clean = term.trim();
    if (!clean) return;
    dispatch(addSearchHistory(clean));
    dispatch(setMobileSearchOpen(false));
    setOpen(false);
    navigate(`/search?q=${encodeURIComponent(clean)}`);
    if (onSubmitted) onSubmitted();
  }

  function handleSelectSuggestion(item) {
    const mediaType = getMediaType(item);
    const title = item.title || item.name || query;
    if (title) dispatch(addSearchHistory(title));
    dispatch(setMobileSearchOpen(false));
    setOpen(false);
    navigate(`/${mediaType}/${item.id}`);
    if (onSubmitted) onSubmitted();
  }

  function handleKeyDown(e) {
    const items = query.trim() ? suggestions : searchHistory;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setOpen(true);
      setActiveIndex((prev) => (prev + 1 < items.length ? prev + 1 : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setOpen(true);
      setActiveIndex((prev) => (prev - 1 >= 0 ? prev - 1 : items.length - 1));
    } else if (e.key === 'Escape') {
      setOpen(false);
      setActiveIndex(-1);
    } else if (e.key === 'Enter') {
      if (activeIndex >= 0 && items[activeIndex]) {
        e.preventDefault();
        if (query.trim()) {
          handleSelectSuggestion(items[activeIndex]);
        } else {
          setQuery(items[activeIndex]);
          submitSearch(items[activeIndex]);
        }
      }
    }
  }

  return (
    <div ref={containerRef} className="relative w-full max-w-xl">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submitSearch(query);
        }}
        className="flex h-10 w-full items-center overflow-hidden rounded-full border border-[#2c2c2c] bg-[#121212] focus-within:border-[#f2542d]/70"
      >
        <input
          ref={inputRef}
          type="text"
          value={query}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onKeyDown={handleKeyDown}
          placeholder="Search movies, TV shows..."
          className="h-full flex-1 bg-transparent pl-4 pr-2 text-sm text-[#f1f1f1] placeholder-[#888888] focus:outline-none"
          aria-label="Search movies and TV shows"
        />
        {query && (
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setSuggestions([]);
              inputRef.current?.focus();
            }}
            className="mr-1 rounded-full p-1.5 text-[#aaaaaa] hover:bg-[#242424] hover:text-white"
            aria-label="Clear search"
          >
            <X className="h-4 w-4" />
          </button>
        )}
        <button
          type="submit"
          className="flex h-full items-center justify-center border-l border-[#2c2c2c] bg-[#222222] px-4 text-[#f1f1f1] transition hover:bg-[#2c2c2c]"
          aria-label="Search"
        >
          <Search className="h-4 w-4" />
        </button>
      </form>

      {open && (
        <SearchSuggestions
          query={query}
          suggestions={suggestions}
          loading={loading}
          activeIndex={activeIndex}
          searchHistory={searchHistory}
          onSelectSuggestion={handleSelectSuggestion}
          onSelectHistory={(term) => {
            setQuery(term);
            submitSearch(term);
          }}
          onRemoveHistoryItem={(term) => dispatch(removeSearchHistoryItem(term))}
          onClearHistory={() => dispatch(clearSearchHistory())}
        />
      )}
    </div>
  );
}
