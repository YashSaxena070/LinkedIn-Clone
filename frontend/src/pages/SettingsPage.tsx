import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronRight,
  Database,
  LogOut,
  ShieldCheck,
  Trash2,
  User,
} from 'lucide-react';
import { toast } from 'sonner';
import { UserAvatar } from '@/components/common/UserAvatar';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/hooks/useAuth';
import { cn } from '@/lib/utils';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { cacheUserIdentity, clearLikedCacheForUser } from '@/store/slices/authSlice';
import { clearActionHistory } from '@/store/slices/networkCacheSlice';

type SettingsSection = 'all' | 'preferences' | 'security' | 'activity';

function splitFullName(fullName?: string | null): { first: string; last: string } {
  const trimmed = (fullName ?? '').trim();
  if (!trimmed) return { first: '', last: '' };
  const parts = trimmed.split(/\s+/);
  return {
    first: parts[0] ?? '',
    last: parts.slice(1).join(' '),
  };
}

export function SettingsPage() {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { user, likedPostIds, logout } = useAuth();
  const actionHistory = useAppSelector((state) => state.networkCache.actionHistory);

  const [activeSection, setActiveSection] = useState<SettingsSection>('all');
  const initialNames = splitFullName(user?.name);
  const [firstName, setFirstName] = useState(initialNames.first);
  const [lastName, setLastName] = useState(initialNames.last);

  useEffect(() => {
    const parsed = splitFullName(user?.name);
    setFirstName(parsed.first);
    setLastName(parsed.last);
  }, [user?.name]);

  const displayName = user?.name || (user?.id ? `Member #${user.id}` : 'Member');
  const combinedInputName = [firstName.trim(), lastName.trim()].filter(Boolean).join(' ');
  const isDirty = combinedInputName !== (user?.name ?? '').trim();

  const handleSavePreferences = (e: React.FormEvent) => {
    e.preventDefault();
    if (!combinedInputName) {
      toast.error('Please enter at least a first name.');
      return;
    }
    dispatch(
      cacheUserIdentity({
        userId: user?.id,
        email: user?.email,
        name: combinedInputName,
      })
    );
    toast.success('Display name updated for your account.');
  };

  const handleClearLikedCache = () => {
    if (!user?.id) return;
    dispatch(clearLikedCacheForUser(user.id));
    toast.success('Liked posts cleared.');
  };

  const handleClearActionHistory = () => {
    dispatch(clearActionHistory());
    toast.success('Recent connection activity cleared.');
  };

  const handleConfirmLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems: {
    id: SettingsSection;
    label: string;
    icon: typeof User;
  }[] = [
    { id: 'preferences', label: 'Account preferences', icon: User },
    { id: 'security', label: 'Sign in & security', icon: ShieldCheck },
    { id: 'activity', label: 'Data & privacy', icon: Database },
  ];

  const showPreferences = activeSection === 'all' || activeSection === 'preferences';
  const showSecurity = activeSection === 'all' || activeSection === 'security';
  const showActivity = activeSection === 'all' || activeSection === 'activity';

  return (
    <div className="space-y-6">
      {/* Header Row */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-[28px] font-bold leading-tight tracking-[-0.02em] text-[#17283F] sm:text-[32px]">
            Settings &amp; privacy
          </h1>
          <p className="mt-1 text-[14px] text-[#6B788B]">
            Your account. Your preferences. Your peace of mind.
          </p>
        </div>

        <Link
          to={user ? `/profile/${user.id}` : '/home'}
          className="inline-flex items-center gap-1 text-[13px] font-semibold text-[#1766DF] transition-colors hover:text-[#1254B8]"
        >
          View public profile
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* Main 2-Column Settings Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[268px_minmax(0,1fr)] lg:items-start">
        {/* Left Navigation Sidebar */}
        <aside className="space-y-4">
          <Card>
            <CardContent className="p-4">
              <p className="px-3 pb-2.5 pt-1 text-[11px] font-semibold uppercase tracking-[0.06em] text-[#6B788B]">
                Your account
              </p>

              <nav className="space-y-1">
                <button
                  type="button"
                  onClick={() => setActiveSection('all')}
                  className={cn(
                    'flex w-full items-center justify-between rounded-[10px] px-3 py-2.5 text-left text-[13px] transition-colors',
                    activeSection === 'all'
                      ? 'bg-[#EBF2FF] font-semibold text-[#1766DF]'
                      : 'font-medium text-[#6B788B] hover:bg-[#F4F7FB] hover:text-[#17283F]'
                  )}
                >
                  <span>All settings</span>
                  <ChevronRight className="h-4 w-4 shrink-0 opacity-70" />
                </button>

                {navItems.map((item) => {
                  const active = activeSection === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveSection(item.id)}
                      className={cn(
                        'flex w-full items-center justify-between rounded-[10px] px-3 py-2.5 text-left text-[13px] transition-colors',
                        active
                          ? 'bg-[#EBF2FF] font-semibold text-[#1766DF]'
                          : 'font-medium text-[#6B788B] hover:bg-[#F4F7FB] hover:text-[#17283F]'
                      )}
                    >
                      <span>{item.label}</span>
                      <ChevronRight className="h-4 w-4 shrink-0 opacity-70" />
                    </button>
                  );
                })}
              </nav>

              <div className="my-3 border-t border-[#E5EAF1]" />

              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <button
                    type="button"
                    className="flex w-full items-center gap-2 rounded-[10px] px-3 py-2 text-left text-[13px] font-semibold text-[#17283F] transition-colors hover:bg-[#FFF4F3] hover:text-[#B8443D]"
                  >
                    <span>Sign out</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Sign out of LinkSphere?</AlertDialogTitle>
                    <AlertDialogDescription>
                      You can sign back in anytime with your email and password. Your posts and
                      connections remain safely saved.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={handleConfirmLogout}>
                      Sign out
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </CardContent>
          </Card>

          {/* Soft Blue Editorial Callout */}
          <div className="rounded-2xl bg-[#E8EFFB] p-5">
            <p className="text-[16px] font-bold text-[#17283F]">You&apos;re in control.</p>
            <p className="mt-1.5 text-[12.5px] leading-relaxed text-[#6B788B]">
              Choose what you share and how you connect. You can update your preferences at any
              time.
            </p>
          </div>

          <footer className="px-2 pt-1 text-[11.5px] text-[#6B788B]">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <Link to="/home" className="hover:text-[#17283F]">
                Home
              </Link>
              <Link to="/network" className="hover:text-[#17283F]">
                My network
              </Link>
              <Link to="/explore" className="hover:text-[#17283F]">
                Explore
              </Link>
            </div>
            <p className="mt-1.5">LinkSphere &copy; {new Date().getFullYear()}</p>
          </footer>
        </aside>

        {/* Right Workspace */}
        <div className="space-y-5">
          {/* Identity Banner Card */}
          <Card>
            <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
              <div className="flex items-center gap-4 min-w-0">
                <UserAvatar name={displayName} userId={user?.id} size="lg" />
                <div className="min-w-0">
                  <h2 className="truncate text-[20px] font-bold text-[#17283F]">{displayName}</h2>
                  <p className="mt-0.5 text-[13px] text-[#6B788B]">
                    Your professional identity starts here.
                  </p>
                </div>
              </div>

              <Button asChild variant="soft" size="sm" className="shrink-0 self-start sm:self-auto">
                <Link to={user ? `/profile/${user.id}` : '/home'}>View profile</Link>
              </Button>
            </CardContent>
          </Card>

          {/* Nested 2-Column Content Grid */}
          <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_316px] xl:items-start">
            {/* Main Left Sub-column: Account Preferences */}
            {showPreferences && (
              <form onSubmit={handleSavePreferences} className="space-y-4">
                <Card>
                  <CardContent className="p-5 sm:p-6">
                    <div>
                      <h2 className="text-[18px] font-bold text-[#17283F]">Account preferences</h2>
                      <p className="mt-0.5 text-[12.5px] text-[#6B788B]">
                        Keep your profile information up to date.
                      </p>
                    </div>

                    <div className="my-4 border-t border-[#E5EAF1]" />

                    <div className="space-y-4">
                      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                        <div className="space-y-1.5">
                          <Label
                            htmlFor="settings-first-name"
                            className="text-[12.5px] font-semibold text-[#17283F]"
                          >
                            First name
                          </Label>
                          <Input
                            id="settings-first-name"
                            value={firstName}
                            onChange={(e) => setFirstName(e.target.value)}
                            placeholder="First name"
                            className="h-11"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <Label
                            htmlFor="settings-last-name"
                            className="text-[12.5px] font-semibold text-[#17283F]"
                          >
                            Last name
                          </Label>
                          <Input
                            id="settings-last-name"
                            value={lastName}
                            onChange={(e) => setLastName(e.target.value)}
                            placeholder="Last name"
                            className="h-11"
                          />
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <Label
                          htmlFor="settings-email"
                          className="text-[12.5px] font-semibold text-[#17283F]"
                        >
                          Email address
                        </Label>
                        <Input
                          id="settings-email"
                          value={user?.email ?? ''}
                          readOnly
                          disabled
                          className="h-11 bg-[#F4F7FB] text-[#6B788B]"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <Label
                          htmlFor="settings-member-id"
                          className="text-[12.5px] font-semibold text-[#17283F]"
                        >
                          Member ID
                        </Label>
                        <Input
                          id="settings-member-id"
                          value={user?.id ? `Member #${user.id}` : '—'}
                          readOnly
                          disabled
                          className="h-11 bg-[#F4F7FB] text-[#6B788B]"
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Save Banner Card */}
                <Card>
                  <CardContent className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="text-[14px] font-bold text-[#17283F]">
                        Make this profile yours.
                      </p>
                      <p className="mt-0.5 text-[12px] text-[#6B788B]">
                        Your display name helps connections recognize you across LinkSphere.
                      </p>
                    </div>
                    <Button
                      type="submit"
                      disabled={!isDirty || !combinedInputName}
                      className="shrink-0 px-5"
                    >
                      Save changes
                    </Button>
                  </CardContent>
                </Card>
              </form>
            )}

            {/* Right Sub-column: Sign in & security + Data & activity */}
            {(showSecurity || showActivity) && (
              <div
                className={cn(
                  'space-y-4',
                  !showPreferences && 'xl:col-span-2 grid grid-cols-1 gap-4 md:grid-cols-2 md:space-y-0'
                )}
              >
                {showSecurity && (
                  <Card>
                    <CardContent className="p-5 sm:p-6">
                      <h2 className="text-[17px] font-bold text-[#17283F]">Sign in &amp; security</h2>
                      <p className="mt-0.5 text-[12.5px] text-[#6B788B]">
                        A safer space for your network.
                      </p>

                      <div className="mt-4 divide-y divide-[#E5EAF1]">
                        <div className="flex items-center justify-between gap-3 py-3 first:pt-1">
                          <div className="min-w-0">
                            <p className="text-[13.5px] font-semibold text-[#17283F]">
                              Account status
                            </p>
                            <p className="mt-0.5 truncate text-[12px] text-[#6B788B]">
                              {user?.email ?? 'Signed in'}
                            </p>
                          </div>
                          <Badge variant="success" className="shrink-0 gap-1">
                            <Check className="h-3 w-3" />
                            Active
                          </Badge>
                        </div>

                        <div className="flex items-center justify-between gap-3 py-3 last:pb-1">
                          <div>
                            <p className="text-[13.5px] font-semibold text-[#17283F]">
                              Password sign-in
                            </p>
                            <p className="mt-0.5 text-[12px] text-[#6B788B]">
                              Protected with account credentials
                            </p>
                          </div>
                          <Badge variant="default" className="shrink-0">
                            Protected
                          </Badge>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )}

                {showActivity && (
                  <Card>
                    <CardContent className="p-5 sm:p-6">
                      <h2 className="text-[17px] font-bold text-[#17283F]">Data &amp; privacy</h2>
                      <p className="mt-0.5 text-[12.5px] text-[#6B788B]">
                        Review and manage your activity on LinkSphere.
                      </p>

                      <div className="mt-4 divide-y divide-[#E5EAF1]">
                        <div className="flex items-center justify-between gap-3 py-3 first:pt-1">
                          <div>
                            <p className="text-[13.5px] font-semibold text-[#17283F]">
                              Liked posts
                            </p>
                            <p className="mt-0.5 text-[12px] text-[#6B788B]">
                              {likedPostIds.length}{' '}
                              {likedPostIds.length === 1 ? 'post' : 'posts'} liked
                            </p>
                          </div>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            disabled={likedPostIds.length === 0}
                            onClick={handleClearLikedCache}
                            className="h-8 gap-1 px-2.5 text-[12px] text-[#1766DF] hover:text-[#1254B8]"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Reset
                          </Button>
                        </div>

                        <div className="flex items-center justify-between gap-3 py-3 last:pb-1">
                          <div>
                            <p className="text-[13.5px] font-semibold text-[#17283F]">
                              Connection activity
                            </p>
                            <p className="mt-0.5 text-[12px] text-[#6B788B]">
                              {actionHistory.length} recent{' '}
                              {actionHistory.length === 1 ? 'update' : 'updates'}
                            </p>
                          </div>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            disabled={actionHistory.length === 0}
                            onClick={handleClearActionHistory}
                            className="h-8 gap-1 px-2.5 text-[12px] text-[#1766DF] hover:text-[#1254B8]"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Clear
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>
            )}
          </div>

          {/* Bottom Soft Rose Sign Out Banner */}
          <div className="flex flex-col gap-3 rounded-2xl border border-[#F6D3CE] bg-[#FFF4F3] p-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[14.5px] font-bold text-[#B8443D]">Sign out of account</p>

            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button type="button" variant="destructive" className="shrink-0 gap-1.5 px-5">
                  <LogOut className="h-4 w-4" />
                  Sign out
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Sign out of your account?</AlertDialogTitle>
                  <AlertDialogDescription>
                    You can sign back in anytime. Your posts and network connections remain safely
                    saved in your account.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Stay signed in</AlertDialogCancel>
                  <AlertDialogAction onClick={handleConfirmLogout}>Sign out</AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>
      </div>
    </div>
  );
}
