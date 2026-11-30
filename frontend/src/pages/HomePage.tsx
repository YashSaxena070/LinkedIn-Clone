import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpDown,
  Compass,
  FileText,
  RefreshCw,
  Search,
  Settings,
  User,
  Users,
} from 'lucide-react';
import { toast } from 'sonner';
import { UserAvatar } from '@/components/common/UserAvatar';
import { PeopleSuggestionsCard } from '@/components/network/PeopleSuggestionsCard';
import { CreatePostCard } from '@/components/posts/CreatePostCard';
import { PostList } from '@/components/posts/PostList';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/hooks/useAuth';
import { useFeed } from '@/hooks/useFeed';
import { useUserPosts } from '@/hooks/usePosts';
import { cn } from '@/lib/utils';

function getTimeGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

function getFormattedToday(): string {
  return new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });
}

export function HomePage() {
  const navigate = useNavigate();
  const { user, likedPostIds } = useAuth();
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest'>('newest');
  const [scope, setScope] = useState<'all' | 'mine'>('all');
  const [profileIdInput, setProfileIdInput] = useState('');
  const [postIdInput, setPostIdInput] = useState('');

  const { posts, connections, isLoading, isFetching, error, refetchAll } = useFeed(
    sortOrder,
    scope
  );
  const myPostsQuery = useUserPosts(user?.id);

  const displayName = user?.name || (user?.id ? `Member #${user.id}` : 'Member');
  const firstName = user?.name?.trim().split(/\s+/)[0] || displayName;
  const greeting = getTimeGreeting();
  const todayLabel = getFormattedToday();

  const handleOpenProfileById = (e: React.FormEvent) => {
    e.preventDefault();
    const id = Number(profileIdInput.trim());
    if (!Number.isInteger(id) || id <= 0) {
      toast.error('Please enter a valid positive member ID.');
      return;
    }
    navigate(`/profile/${id}`);
  };

  const handleOpenPostById = (e: React.FormEvent) => {
    e.preventDefault();
    const id = Number(postIdInput.trim());
    if (!Number.isInteger(id) || id <= 0) {
      toast.error('Please enter a valid positive post ID.');
      return;
    }
    navigate(`/posts/${id}`);
  };

  return (
    <div className="space-y-6">
      {/* Editorial Greeting Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#1766DF]">
            Your daily dose of possibility
          </p>
          <h1 className="mt-1 text-[28px] font-bold leading-tight tracking-[-0.02em] text-[#17283F] sm:text-[32px]">
            {greeting}, {firstName}
          </h1>
          <p className="mt-1 text-[14px] text-[#6B788B]">
            Let&apos;s make your next connection count.
          </p>
        </div>
        <p className="text-[13px] font-medium text-[#6B788B] sm:pb-1">{todayLabel}</p>
      </div>

      {/* Main 3-column Workspace */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[268px_minmax(0,1fr)_316px] lg:items-start">
        {/* Left Rail */}
        <aside className="space-y-4">
          {/* Profile Snapshot Card */}
          <Card className="overflow-hidden">
            <div className="relative h-[68px] overflow-hidden bg-[#DCE8FC]">
              <div className="pointer-events-none absolute -right-5 -top-7 h-28 w-28 rounded-full bg-[#C6D9FA]/75" />
              <div className="pointer-events-none absolute right-10 top-6 h-14 w-14 rounded-full bg-[#C6D9FA]/45" />
            </div>
            <CardContent className="px-5 pb-4 pt-0">
              <div className="-mt-8 mb-3 flex items-end justify-between">
                <Link to={user ? `/profile/${user.id}` : '/network'} className="block">
                  <UserAvatar
                    name={user?.name}
                    userId={user?.id}
                    size="lg"
                    className="ring-4 ring-white shadow-sm"
                  />
                </Link>
                {user?.id !== undefined && (
                  <span className="rounded-full bg-[#F4F7FB] px-2.5 py-0.5 text-[11px] font-medium text-[#6B788B]">
                    ID #{user.id}
                  </span>
                )}
              </div>

              <div>
                <Link
                  to={user ? `/profile/${user.id}` : '/network'}
                  className="text-[17px] font-bold leading-snug text-[#17283F] transition-colors hover:text-[#1766DF]"
                >
                  {displayName}
                </Link>
                <p className="mt-0.5 truncate text-[12.5px] text-[#6B788B]">{user?.email}</p>
              </div>

              <div className="mt-4 space-y-2.5 border-t border-[#E5EAF1] pt-3.5 text-[12.5px]">
                <Link
                  to="/network"
                  className="flex items-center justify-between text-[#6B788B] transition-colors hover:text-[#17283F]"
                >
                  <span>Connections</span>
                  <span className="font-bold text-[#1766DF]">{connections.length}</span>
                </Link>
                <div className="flex items-center justify-between text-[#6B788B]">
                  <span>Posts shared</span>
                  <span className="font-bold text-[#1766DF]">
                    {myPostsQuery.data?.length ?? 0}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[#6B788B]">
                  <span>Posts liked</span>
                  <span className="font-bold text-[#17283F]">{likedPostIds.length}</span>
                </div>
              </div>

              <div className="mt-4 border-t border-[#E5EAF1] pt-3">
                <Link
                  to={user ? `/profile/${user.id}` : '/network'}
                  className="inline-flex items-center gap-2 text-[12.5px] font-semibold text-[#17283F] transition-colors hover:text-[#1766DF]"
                >
                  <User className="h-4 w-4 text-[#6B788B]" />
                  View your profile
                </Link>
              </div>
            </CardContent>
          </Card>

          {/* Shortcuts Card */}
          <Card>
            <CardContent className="p-5">
              <h2 className="text-[14px] font-bold text-[#17283F]">Your shortcuts</h2>
              <nav className="mt-3 space-y-1">
                <Link
                  to="/network"
                  className="flex items-start gap-3 rounded-xl px-2 py-2 transition-colors hover:bg-[#F4F7FB]"
                >
                  <Users className="mt-0.5 h-4 w-4 shrink-0 text-[#6B788B]" />
                  <div className="min-w-0">
                    <p className="text-[13px] font-semibold text-[#17283F]">My network</p>
                    <p className="text-[11.5px] text-[#6B788B]">
                      {connections.length}{' '}
                      {connections.length === 1 ? 'connection' : 'connections'}
                    </p>
                  </div>
                </Link>

                <Link
                  to="/explore"
                  className="flex items-start gap-3 rounded-xl px-2 py-2 transition-colors hover:bg-[#F4F7FB]"
                >
                  <Compass className="mt-0.5 h-4 w-4 shrink-0 text-[#6B788B]" />
                  <div className="min-w-0">
                    <p className="text-[13px] font-semibold text-[#17283F]">Explore</p>
                    <p className="text-[11.5px] text-[#6B788B]">
                      Find people &amp; posts
                    </p>
                  </div>
                </Link>

                <Link
                  to="/settings"
                  className="flex items-start gap-3 rounded-xl px-2 py-2 transition-colors hover:bg-[#F4F7FB]"
                >
                  <Settings className="mt-0.5 h-4 w-4 shrink-0 text-[#6B788B]" />
                  <div className="min-w-0">
                    <p className="text-[13px] font-semibold text-[#17283F]">
                      Settings &amp; privacy
                    </p>
                    <p className="text-[11.5px] text-[#6B788B]">Account preferences</p>
                  </div>
                </Link>
              </nav>
            </CardContent>
          </Card>

          {/* Editorial Callout Card */}
          <div className="rounded-2xl bg-[#E8EFFB] p-5">
            <p className="text-[16px] font-bold leading-snug text-[#17283F]">
              A little ambition.
              <br />A lot of possibility.
            </p>
            <p className="mt-2 text-[12px] leading-relaxed text-[#6B788B]">
              Strengthen your professional circle and stay updated with the people who inspire you.
            </p>
            <Link
              to="/network"
              className="mt-3.5 inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[#1766DF] transition-colors hover:text-[#1254B8]"
            >
              Grow your network
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </aside>

        {/* Center Column */}
        <section className="space-y-4">
          <CreatePostCard />

          {/* Feed Controls Row */}
          <div className="flex flex-wrap items-center justify-between gap-2 px-0.5 pt-1">
            <div className="flex items-center gap-2">
              <h2 className="text-[15px] font-bold text-[#17283F]">Your feed</h2>
              <div className="ml-1 inline-flex items-center rounded-full bg-white p-0.5 ring-1 ring-[#E5EAF1]">
                <button
                  type="button"
                  onClick={() => setScope('all')}
                  className={cn(
                    'rounded-full px-3 py-1 text-[12px] font-semibold transition-colors',
                    scope === 'all'
                      ? 'bg-[#1766DF] text-white'
                      : 'text-[#6B788B] hover:text-[#17283F]'
                  )}
                >
                  All updates
                </button>
                <button
                  type="button"
                  onClick={() => setScope('mine')}
                  className={cn(
                    'rounded-full px-3 py-1 text-[12px] font-semibold transition-colors',
                    scope === 'mine'
                      ? 'bg-[#1766DF] text-white'
                      : 'text-[#6B788B] hover:text-[#17283F]'
                  )}
                >
                  My posts ({myPostsQuery.data?.length ?? 0})
                </button>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setSortOrder((prev) => (prev === 'newest' ? 'oldest' : 'newest'))}
                className="h-8 gap-1.5 rounded-lg px-2.5 text-[12px] font-semibold text-[#6B788B] hover:text-[#17283F]"
              >
                <ArrowUpDown className="h-3.5 w-3.5" />
                {sortOrder === 'newest' ? 'Most recent' : 'Earliest first'}
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => refetchAll()}
                disabled={isFetching}
                aria-label="Refresh feed"
                className="h-8 w-8 rounded-lg text-[#6B788B] hover:text-[#17283F]"
              >
                <RefreshCw className={cn('h-3.5 w-3.5', isFetching && 'animate-spin')} />
              </Button>
            </div>
          </div>

          <PostList
            posts={posts}
            isLoading={isLoading}
            error={error}
            onRetry={refetchAll}
            emptyTitle={scope === 'mine' ? "You haven't shared a post yet" : 'Your feed is quiet'}
            emptyDescription={
              scope === 'mine'
                ? 'Share an update with a photo above to kick off your presence on LinkSphere.'
                : 'Share your first post above or connect with peers in My network to see updates from your connections.'
            }
            emptyAction={
              <>
                <Button asChild variant="soft" size="sm">
                  <Link to="/network">
                    <Users className="h-4 w-4" />
                    Explore my network
                  </Link>
                </Button>
                <Button asChild variant="outline" size="sm">
                  <Link to="/explore">
                    <Compass className="h-4 w-4" />
                    Browse explore
                  </Link>
                </Button>
              </>
            }
          />
        </section>

        {/* Right Rail */}
        <aside className="space-y-4">
          {/* Quick Find Card */}
          <Card>
            <CardContent className="p-5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="text-[16px] font-bold text-[#17283F]">Quick find</h2>
                  <p className="mt-0.5 text-[12.5px] text-[#6B788B]">
                    Open any member profile or post by ID
                  </p>
                </div>
                <Search className="mt-0.5 h-4 w-4 shrink-0 text-[#6B788B]" />
              </div>

              <div className="mt-4 space-y-3">
                <form onSubmit={handleOpenProfileById} className="space-y-1.5">
                  <label
                    htmlFor="home-member-lookup"
                    className="block text-[12px] font-semibold text-[#17283F]"
                  >
                    Member profile
                  </label>
                  <div className="flex gap-2">
                    <Input
                      id="home-member-lookup"
                      type="number"
                      min={1}
                      placeholder="Member ID (e.g. 2)"
                      value={profileIdInput}
                      onChange={(e) => setProfileIdInput(e.target.value)}
                      className="h-9 bg-[#F4F7FB] text-[13px]"
                    />
                    <Button type="submit" variant="soft" size="sm" className="h-9 px-3.5">
                      Open
                    </Button>
                  </div>
                </form>

                <form onSubmit={handleOpenPostById} className="space-y-1.5">
                  <label
                    htmlFor="home-post-lookup"
                    className="block text-[12px] font-semibold text-[#17283F]"
                  >
                    Post
                  </label>
                  <div className="flex gap-2">
                    <Input
                      id="home-post-lookup"
                      type="number"
                      min={1}
                      placeholder="Post ID (e.g. 10)"
                      value={postIdInput}
                      onChange={(e) => setPostIdInput(e.target.value)}
                      className="h-9 bg-[#F4F7FB] text-[13px]"
                    />
                    <Button type="submit" variant="soft" size="sm" className="h-9 px-3.5">
                      <FileText className="h-3.5 w-3.5" />
                      View
                    </Button>
                  </div>
                </form>
              </div>

              <Link
                to="/explore"
                className="mt-4 inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[#1766DF] transition-colors hover:text-[#1254B8]"
              >
                Search all people &amp; posts
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </CardContent>
          </Card>

          <PeopleSuggestionsCard
            myUserId={user?.id}
            firstDegreeConnections={connections}
            title="Fresh perspectives"
            subtitle="People connected with your network"
            showQuickConnect={true}
          />

          {/* Compact Footer */}
          <footer className="px-2 pt-1 text-[11.5px] text-[#6B788B]">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <Link to="/network" className="hover:text-[#17283F]">
                My network
              </Link>
              <Link to="/explore" className="hover:text-[#17283F]">
                Explore
              </Link>
              <Link to="/settings" className="hover:text-[#17283F]">
                Privacy &amp; settings
              </Link>
            </div>
            <p className="mt-1.5">LinkSphere &copy; {new Date().getFullYear()}</p>
          </footer>
        </aside>
      </div>
    </div>
  );
}
