import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Bookmark, History, LogOut, PlayCircle, Settings } from 'lucide-react';
import { logoutUser } from '../store/slices/authSlice';
import { clearWatchlist } from '../store/slices/watchlistSlice';
import { clearLocalHistory } from '../store/slices/historySlice';

export function ProfilePage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector((state) => state.auth.user);

  if (!user) {
    navigate('/auth', { replace: true });
    return null;
  }

  async function handleLogout() {
    await dispatch(logoutUser());
    dispatch(clearWatchlist());
    dispatch(clearLocalHistory());
    navigate('/');
  }

  return (
    <div className="mx-auto max-w-lg space-y-4">
      <div className="flex items-center gap-4 rounded-xl border border-[#242424] bg-[#141414] p-5">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#f2542d] text-lg font-semibold text-white">
          {user.name?.charAt(0).toUpperCase() || 'U'}
        </div>
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-lg font-semibold text-[#f1f1f1]">{user.name}</h1>
          <p className="truncate text-xs text-[#aaaaaa]">{user.email}</p>
        </div>
      </div>

      <div className="divide-y divide-[#222222] overflow-hidden rounded-xl border border-[#242424] bg-[#141414]">
        <Link to="/watchlist" className="flex items-center gap-3 px-4 py-3.5 text-sm hover:bg-[#1a1a1a]">
          <Bookmark className="h-4 w-4 text-[#aaaaaa]" />
          Watchlist &amp; Favourites
        </Link>
        <Link to="/continue-watching" className="flex items-center gap-3 px-4 py-3.5 text-sm hover:bg-[#1a1a1a]">
          <PlayCircle className="h-4 w-4 text-[#aaaaaa]" />
          Continue Watching
        </Link>
        <Link to="/history" className="flex items-center gap-3 px-4 py-3.5 text-sm hover:bg-[#1a1a1a]">
          <History className="h-4 w-4 text-[#aaaaaa]" />
          Watch History
        </Link>
        <Link to="/settings" className="flex items-center gap-3 px-4 py-3.5 text-sm hover:bg-[#1a1a1a]">
          <Settings className="h-4 w-4 text-[#aaaaaa]" />
          Settings &amp; Audio Language
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 px-4 py-3.5 text-left text-sm text-[#f2542d] hover:bg-[#1a1a1a]"
        >
          <LogOut className="h-4 w-4" />
          Sign out
        </button>
      </div>
    </div>
  );
}
