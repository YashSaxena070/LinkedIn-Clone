import { useState, type FormEvent } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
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
  { to: '/network', label: 'My network', icon: Users },
  { to: '/explore', label: 'Explore', icon: Compass },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export function Navbar() {
  const { user, logout } = useAuth();
  const [searchValue, setSearchValue] = useState('');
  const navigate = useNavigate();
  const location = useLocation();

  const displayName = user?.name || (user ? `Member #${user.id}` : 'Member');
  const isMeSectionActive =
    location.pathname.startsWith('/profile') || location.pathname.startsWith('/settings');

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
      <header className="sticky top-0 z-40 h-20 border-b border-[#E5EAF1] bg-white">
        <div className="mx-auto flex h-full max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-8 lg:px-12">
          {/* Left: Brand + Global Search */}
          <div className="flex flex-1 items-center gap-6 lg:gap-10 min-w-0 max-w-xl">
            <Link to="/" className="shrink-0 focus:outline-none">
              <BrandLogo showWordmark={false} size="md" className="sm:hidden" />
              <BrandLogo showWordmark size="md" className="hidden sm:inline-flex" />
            </Link>

            <form onSubmit={handleSearchSubmit} className="relative flex-1 max-w-[302px]">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-[#6B788B]" />
              <input
                type="search"
                value={searchValue}
                onChange={(e) => setSearchValue(e.target.value)}
                placeholder="Search people, posts, and more"
                aria-label="Search people and posts"
                className="h-[42px] w-full rounded-[10px] border border-transparent bg-[#F4F7FB] pl-10 pr-3.5 text-[13px] text-[#17283F] placeholder:text-[#6B788B] transition-all focus:border-[#1766DF]/40 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1766DF]/20"
              />
            </form>
          </div>

          {/* Right: Desktop Navigation + Me Dropdown */}
          <div className="flex items-center gap-2 lg:gap-4">
            <nav className="hidden md:flex items-center gap-2 lg:gap-6" aria-label="Main navigation">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    className={({ isActive }) =>
                      cn(
                        'relative flex h-20 min-w-[74px] flex-col items-center justify-center gap-1 px-2.5 text-xs font-medium transition-colors',
                        isActive
                          ? 'text-[#1766DF] font-semibold'
                          : 'text-[#6B788B] hover:text-[#17283F]'
                      )
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <Icon
                          className={cn(
                            'h-[21px] w-[21px]',
                            isActive ? 'text-[#1766DF]' : 'text-[#6B788B]'
                          )}
                          strokeWidth={1.8}
                        />
                        <span>{item.label}</span>
                        {isActive && (
                          <span className="absolute bottom-0 left-1 right-1 h-1 rounded-t-[2px] bg-[#1766DF]" />
                        )}
                      </>
                    )}
                  </NavLink>
                );
              })}
            </nav>

            <div className="hidden md:block h-8 w-px bg-[#E5EAF1] mx-1" />

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  className={cn(
                    'relative flex h-20 items-center gap-2.5 px-2 text-left transition-colors focus:outline-none',
                    isMeSectionActive ? 'text-[#1766DF]' : 'text-[#17283F]'
                  )}
                >
                  <UserAvatar name={user?.name} userId={user?.id} size="sm" className="h-10 w-10" />
                  <span className="hidden sm:inline text-[13px] font-semibold">Me</span>
                  <ChevronDown className="h-3.5 w-3.5 text-[#6B788B]" />
                  {isMeSectionActive && (
                    <span className="absolute bottom-0 left-1 right-1 h-1 rounded-t-[2px] bg-[#1766DF]" />
                  )}
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-60 rounded-2xl border-[#E5EAF1] p-2">
                <DropdownMenuLabel className="font-normal">
                  <div className="flex items-center gap-2.5 py-1">
                    <UserAvatar name={user?.name} userId={user?.id} size="sm" />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[#17283F]">
                        {displayName}
                      </p>
                      <p className="truncate text-xs text-[#6B788B]">
                        {user?.email || `Member #${user?.id}`}
                      </p>
                    </div>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator className="bg-[#E5EAF1]" />
                <DropdownMenuItem onClick={() => navigate('/profile')}>
                  <User className="h-4 w-4 text-[#6B788B]" />
                  View profile
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => navigate('/network')}>
                  <Users className="h-4 w-4 text-[#6B788B]" />
                  My network
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => navigate('/settings')}>
                  <Settings className="h-4 w-4 text-[#6B788B]" />
                  Settings &amp; privacy
                </DropdownMenuItem>
                <DropdownMenuSeparator className="bg-[#E5EAF1]" />
                <DropdownMenuItem
                  onClick={logout}
                  className="text-[#B8443D] focus:bg-[#FFF4F3] focus:text-[#B8443D]"
                >
                  <LogOut className="h-4 w-4" />
                  Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Mobile navigation"
        className="fixed bottom-0 left-0 right-0 z-40 flex h-16 items-center justify-around border-t border-[#E5EAF1] bg-white/95 backdrop-blur-sm md:hidden"
      >
        {[
          { to: '/', label: 'Home', icon: Home, end: true },
          { to: '/network', label: 'Network', icon: Users },
          { to: '/explore', label: 'Explore', icon: Compass },
          { to: '/profile', label: 'Profile', icon: User },
          { to: '/settings', label: 'Settings', icon: Settings },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                cn(
                  'flex flex-1 flex-col items-center justify-center gap-0.5 py-1.5 text-[10px] font-medium transition-colors',
                  isActive ? 'text-[#1766DF] font-semibold' : 'text-[#6B788B]'
                )
              }
            >
              {({ isActive }) => (
                <>
                  <Icon className="h-5 w-5" strokeWidth={isActive ? 2.1 : 1.7} />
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
