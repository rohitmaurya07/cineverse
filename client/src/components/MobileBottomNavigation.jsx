import { NavLink } from 'react-router-dom';
import { Bookmark, Clapperboard, Home, Search, User } from 'lucide-react';
import { useSelector } from 'react-redux';

export function MobileBottomNavigation() {
  const user = useSelector((state) => state.auth.user);

  const items = [
    { to: '/', label: 'Home', icon: Home, end: true },
    { to: '/movies', label: 'Movies', icon: Clapperboard },
    { to: '/search', label: 'Search', icon: Search },
    { to: '/watchlist', label: 'Watchlist', icon: Bookmark },
    { to: user ? '/profile' : '/auth', label: 'Profile', icon: User },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 flex h-14 items-center justify-around border-t border-[#222222] bg-[#0f0f0f]/95 backdrop-blur-sm md:hidden">
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              `flex flex-1 flex-col items-center justify-center gap-0.5 py-1 text-[11px] transition ${
                isActive ? 'text-[#f2542d]' : 'text-[#aaaaaa]'
              }`
            }
          >
            <Icon className="h-5 w-5" />
            <span>{item.label}</span>
          </NavLink>
        );
      })}
    </nav>
  );
}
