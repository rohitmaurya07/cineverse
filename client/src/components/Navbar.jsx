import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { ArrowLeft, Bookmark, Film, History, LogOut, Menu, Search, User } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import { setMobileSearchOpen, toggleSidebar } from '../store/slices/uiSlice';
import { logoutUser } from '../store/slices/authSlice';
import { clearWatchlist } from '../store/slices/watchlistSlice';
import { clearLocalHistory } from '../store/slices/historySlice';
import { SearchBar } from './SearchBar';

export function Navbar() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const mobileSearchOpen = useSelector((state) => state.ui.mobileSearchOpen);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    function handleOutside(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  async function handleLogout() {
    setMenuOpen(false);
    await dispatch(logoutUser());
    dispatch(clearWatchlist());
    dispatch(clearLocalHistory());
    navigate('/');
  }

  return (
    <header className="sticky top-0 z-40 h-14 border-b border-[#222222] bg-[#0f0f0f]/95 backdrop-blur-sm">
      {mobileSearchOpen ? (
        <div className="flex h-full items-center gap-2 px-3 md:hidden">
          <button
            type="button"
            onClick={() => dispatch(setMobileSearchOpen(false))}
            className="rounded-full p-2 text-[#f1f1f1] hover:bg-[#222222]"
            aria-label="Close search"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div className="flex-1">
            <SearchBar autoFocus onSubmitted={() => dispatch(setMobileSearchOpen(false))} />
          </div>
        </div>
      ) : (
        <div className="flex h-full items-center justify-between gap-3 px-3 sm:px-4">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => dispatch(toggleSidebar())}
              className="hidden rounded-full p-2 text-[#f1f1f1] transition hover:bg-[#222222] md:inline-flex"
              aria-label="Toggle sidebar"
            >
              <Menu className="h-5 w-5" />
            </button>

            <Link to="/" className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-md bg-[#f2542d] text-white">
                <Film className="h-4 w-4" />
              </span>
              <span className="text-base font-semibold tracking-tight text-[#f1f1f1]">
                CineVerse
              </span>
            </Link>
          </div>

          <div className="hidden flex-1 justify-center px-4 md:flex">
            <SearchBar />
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => dispatch(setMobileSearchOpen(true))}
              className="rounded-full p-2 text-[#f1f1f1] hover:bg-[#222222] md:hidden"
              aria-label="Open search"
            >
              <Search className="h-5 w-5" />
            </button>

            {user ? (
              <div ref={menuRef} className="relative">
                <button
                  type="button"
                  onClick={() => setMenuOpen((prev) => !prev)}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-[#242424] text-xs font-semibold text-[#f1f1f1] ring-1 ring-[#333333] transition hover:ring-[#f2542d]"
                  aria-label="Account menu"
                >
                  {user.name?.charAt(0).toUpperCase() || 'U'}
                </button>

                {menuOpen && (
                  <div className="absolute right-0 top-full mt-2 w-56 rounded-xl border border-[#2a2a2a] bg-[#181818] py-1.5 shadow-2xl">
                    <div className="border-b border-[#242424] px-4 py-2.5">
                      <p className="truncate text-sm font-medium text-[#f1f1f1]">{user.name}</p>
                      <p className="truncate text-xs text-[#aaaaaa]">{user.email}</p>
                    </div>
                    <Link
                      to="/watchlist"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2 text-sm text-[#f1f1f1] hover:bg-[#222222]"
                    >
                      <Bookmark className="h-4 w-4 text-[#aaaaaa]" />
                      Watchlist
                    </Link>
                    <Link
                      to="/history"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2 text-sm text-[#f1f1f1] hover:bg-[#222222]"
                    >
                      <History className="h-4 w-4 text-[#aaaaaa]" />
                      History
                    </Link>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex w-full items-center gap-2.5 px-4 py-2 text-left text-sm text-[#f2542d] hover:bg-[#222222]"
                    >
                      <LogOut className="h-4 w-4" />
                      Sign out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link
                to="/auth"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#303030] bg-[#181818] px-3 py-1.5 text-xs font-medium text-[#f1f1f1] transition hover:border-[#f2542d]/60 hover:bg-[#222222] sm:text-sm"
              >
                <User className="h-4 w-4 text-[#f2542d]" />
                <span>Sign in</span>
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
