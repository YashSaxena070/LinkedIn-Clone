import { useState, type FormEvent } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  ChevronDown,
  Compass,
  Home,
  LogOut,
  Search,
  Settings,
  User,
  Users,
} from 'lucide-react';
import { BrandLogo } from '@/components/common/BrandLogo';
import { UserAvatar } from '@/components/common/UserAvatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useAuth } from '@/hooks/useAuth';
import { cn } from '@/lib/utils';

const NAV_ITEMS = [
  { to: '/', label: 'Home', icon: Home, end: true },
  { to: '/network', label: 'My Network', icon: Users },
  { to: '/explore', label: 'Explore', icon: Compass },
  { to: '/profile', label: 'Profile', icon: User },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export function Navbar() {
  const { user, logout } = useAuth();
  const [searchValue, setSearchValue] = useState('');
  const navigate = useNavigate();

  const displayName = user?.name || (user ? `User #${user.id}` : 'Member');

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = searchValue.trim();
    if (!trimmed) {
      navigate('/explore');
      return;
    }
    navigate(`/explore?q=${encodeURIComponent(trimmed)}`);
  };

  return (
    <>
      <header className="sticky top-0 z-40 h-14 border-b border-black/[0.08] bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex h-full max-w-[1128px] items-center justify-between gap-3 px-3 sm:px-4 lg:px-6">
          {/* Brand + Global Search */}
          <div className="flex flex-1 items-center gap-3 min-w-0 max-w-md">
            <Link to="/" className="shrink-0 focus:outline-none">
              <BrandLogo showWordmark={false} size="md" className="sm:hidden" />
              <BrandLogo showWordmark size="sm" className="hidden sm:inline-flex" />
            </Link>

            <form onSubmit={handleSearchSubmit} className="relative flex-1 max-w-[280px]">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5E5E5E]" />
              <input
                type="search"
                value={searchValue}
                onChange={(e) => setSearchValue(e.target.value)}
                placeholder="Search or enter User / Post ID..."
                aria-label="Search or lookup ID"
                className="h-9 w-full rounded-lg border border-transparent bg-[#EEF3F8] pl-9 pr-3 text-sm text-[#191919] placeholder:text-[#5E5E5E] transition-all focus:border-[#0A66C2]/40 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0A66C2]/20"
              />
            </form>
          </div>

          {/* Desktop Navigation + Profile Dropdown */}
          <div className="flex items-center gap-1 sm:gap-2">
            <nav className="hidden md:flex items-center" aria-label="Main navigation">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    className={({ isActive }) =>
                      cn(
                        'relative flex h-14 min-w-[74px] flex-col items-center justify-center gap-0.5 px-2.5 text-[11px] font-medium transition-colors',
                        isActive
                          ? 'text-[#191919]'
                          : 'text-[#5E5E5E] hover:text-[#191919]'
                      )
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <Icon
                          className={cn(
                            'h-[19px] w-[19px] transition-transform',
                            isActive && 'text-[#0A66C2]'
                          )}
                          strokeWidth={isActive ? 2.2 : 1.8}
                        />
                        <span>{item.label}</span>
                        {isActive && (
                          <span className="absolute bottom-0 left-2 right-2 h-[2px] rounded-t-full bg-[#0A66C2]" />
                        )}
                      </>
                    )}
                  </NavLink>
                );
              })}
            </nav>

            <div className="hidden md:block h-8 w-px bg-black/[0.08] mx-1" />

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  className="flex items-center gap-2 rounded-full py-1 pl-1 pr-2 text-left transition-colors hover:bg-black/[0.04] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0A66C2]"
                >
                  <UserAvatar name={user?.name} userId={user?.id} size="xs" />
                  <div className="hidden lg:block text-left leading-tight">
                    <p className="max-w-[115px] truncate text-xs font-semibold text-[#191919]">
                      {displayName}
                    </p>
                    <p className="text-[11px] text-[#5E5E5E]">Me</p>
                  </div>
                  <ChevronDown className="h-3.5 w-3.5 text-[#5E5E5E]" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-60">
                <DropdownMenuLabel className="font-normal">
                  <div className="flex items-center gap-2.5 py-1">
                    <UserAvatar name={user?.name} userId={user?.id} size="sm" />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[#191919]">
                        {displayName}
                      </p>
                      <p className="truncate text-xs text-[#5E5E5E]">
                        {user?.email || `ID #${user?.id}`}
                      </p>
                    </div>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => navigate('/profile')}>
                  <User className="h-4 w-4 text-[#5E5E5E]" />
                  View Profile
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => navigate('/network')}>
                  <Users className="h-4 w-4 text-[#5E5E5E]" />
                  Manage Network
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => navigate('/settings')}>
                  <Settings className="h-4 w-4 text-[#5E5E5E]" />
                  Account &amp; Security
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={logout}
                  className="text-[#CC1016] focus:bg-red-50 focus:text-[#CC1016]"
                >
                  <LogOut className="h-4 w-4" />
                  Sign Out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Mobile navigation"
        className="fixed bottom-0 left-0 right-0 z-40 flex h-14 items-center justify-around border-t border-black/[0.08] bg-white/95 backdrop-blur-sm md:hidden"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                cn(
                  'flex flex-1 flex-col items-center justify-center gap-0.5 py-1.5 text-[10px] font-medium transition-colors',
                  isActive ? 'text-[#0A66C2]' : 'text-[#5E5E5E]'
                )
              }
            >
              {({ isActive }) => (
                <>
                  <Icon className="h-5 w-5" strokeWidth={isActive ? 2.2 : 1.8} />
                  <span>{item.label}</span>
                </>
              )}
            </NavLink>
          );
        })}
      </nav>
    </>
  );
}

