import { NavLink } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { Bookmark, Clapperboard, Flame, History, Home, PlayCircle, Settings, Tv } from 'lucide-react';

const navItems = [
  { to: '/', label: 'Home', icon: Home, end: true },
  { to: '/movies', label: 'Movies', icon: Clapperboard },
  { to: '/tv', label: 'TV Shows', icon: Tv },
  { to: '/trending', label: 'Trending', icon: Flame },
];

const libraryItems = [
  { to: '/watchlist', label: 'Watchlist', icon: Bookmark },
  { to: '/history', label: 'History', icon: History },
  { to: '/continue-watching', label: 'Continue Watching', icon: PlayCircle },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export function Sidebar() {
  const collapsed = useSelector((state) => state.ui.sidebarCollapsed);

  const renderLink = (item) => {
    const Icon = item.icon;
    return (
      <NavLink
        key={item.to}
        to={item.to}
        end={item.end}
        title={collapsed ? item.label : undefined}
        className={({ isActive }) =>
          `flex items-center rounded-lg px-3 py-2.5 text-sm font-medium transition ${
            collapsed ? 'justify-center' : 'gap-3.5'
          } ${
            isActive
              ? 'bg-[#222222] text-white'
              : 'text-[#aaaaaa] hover:bg-[#181818] hover:text-[#f1f1f1]'
          }`
        }
      >
        {({ isActive }) => (
          <>
            <Icon className={`h-5 w-5 shrink-0 ${isActive ? 'text-[#f2542d]' : ''}`} />
            {!collapsed && <span className="truncate">{item.label}</span>}
          </>
        )}
      </NavLink>
    );
  };

  return (
    <aside
      className={`sticky top-14 hidden h-[calc(100vh-3.5rem)] shrink-0 flex-col border-r border-[#1f1f1f] bg-[#0f0f0f] p-2 transition-all duration-200 md:flex ${
        collapsed ? 'w-[72px]' : 'w-56'
      }`}
    >
      <nav className="space-y-1">{navItems.map(renderLink)}</nav>

      <div className="my-3 border-t border-[#1f1f1f]" />

      {!collapsed && (
        <p className="px-3 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#777777]">
          Library
        </p>
      )}
      <nav className="space-y-1">{libraryItems.map(renderLink)}</nav>
    </aside>
  );
}
