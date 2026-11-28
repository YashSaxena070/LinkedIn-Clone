import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowUpDown,
  Compass,
  RefreshCw,
  Search,
  Server,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { UserAvatar } from '@/components/common/UserAvatar';
import { PeopleSuggestionsCard } from '@/components/network/PeopleSuggestionsCard';
import { CreatePostCard } from '@/components/posts/CreatePostCard';
import { PostList } from '@/components/posts/PostList';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { useAuth } from '@/hooks/useAuth';
import { useFeed } from '@/hooks/useFeed';
import { useUserPosts } from '@/hooks/usePosts';
import { cn } from '@/lib/utils';

export function HomePage() {
  const { user, likedPostIds } = useAuth();
  const navigate = useNavigate();

  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest'>('newest');
  const [scope, setScope] = useState<'all' | 'mine'>('all');
  const [lookupPostId, setLookupPostId] = useState('');
  const [lookupUserId, setLookupUserId] = useState('');

  const { posts, connections, isLoading, isFetching, error, refetchAll } = useFeed(
    sortOrder,
    scope
  );
  const myPostsQuery = useUserPosts(user?.id);

  const displayName = user?.name || (user ? `User #${user.id}` : 'Member');

  const handleLookupPost = (e: FormEvent) => {
    e.preventDefault();
    const id = Number(lookupPostId);
    if (Number.isInteger(id) && id > 0) {
      navigate(`/posts/${id}`);
    }
  };

  const handleLookupUser = (e: FormEvent) => {
    e.preventDefault();
    const id = Number(lookupUserId);
    if (Number.isInteger(id) && id > 0) {
      navigate(`/profile/${id}`);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 items-start">
      {/* LEFT SIDEBAR: Identity & Quick Navigation */}
      <aside className="lg:col-span-3 space-y-3 lg:sticky lg:top-[76px]">
        <Card className="overflow-hidden">
          <div className="h-14 bg-[#0A66C2]/15 border-b border-black/[0.05] relative">
            <div className="absolute inset-0 bg-[radial-gradient(#0A66C2_1px,transparent_1px)] [background-size:14px_14px] opacity-20" />
          </div>
          <CardContent className="px-4 pb-4 pt-0">
            <div className="-mt-8 flex flex-col items-center text-center">
              <Link to="/profile" className="rounded-full ring-4 ring-white">
                <UserAvatar name={user?.name} userId={user?.id} size="lg" />
              </Link>
              <Link
                to="/profile"
                className="mt-2.5 text-base font-semibold text-[#191919] hover:text-[#0A66C2] hover:underline"
              >
                {displayName}
              </Link>
              <p className="mt-0.5 text-xs text-[#5E5E5E] truncate max-w-full">
                {user?.email || `Member ID #${user?.id}`}
              </p>
              <Badge variant="outline" className="mt-2 text-[11px]">
                User ID #{user?.id}
              </Badge>
            </div>

            <Separator className="my-4" />

            <div className="space-y-2 text-xs">
              <Link
                to="/network"
                className="flex items-center justify-between rounded-md px-2 py-1.5 text-[#5E5E5E] hover:bg-[#EEF3F8] hover:text-[#191919] transition-colors"
              >
                <span>1st-degree connections</span>
                <span className="font-semibold text-[#0A66C2] tabular-nums">
                  {connections.length}
                </span>
              </Link>
              <Link
                to="/profile"
                className="flex items-center justify-between rounded-md px-2 py-1.5 text-[#5E5E5E] hover:bg-[#EEF3F8] hover:text-[#191919] transition-colors"
              >
                <span>Posts published</span>
                <span className="font-semibold text-[#0A66C2] tabular-nums">
                  {myPostsQuery.data?.length ?? 0}
                </span>
              </Link>
              <div className="flex items-center justify-between rounded-md px-2 py-1.5 text-[#5E5E5E]">
                <span>Liked posts (session)</span>
                <span className="font-semibold text-[#191919] tabular-nums">
                  {likedPostIds.length}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="hidden lg:block">
          <CardContent className="p-3 space-y-1 text-xs font-medium">
            <Link
              to="/network"
              className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[#191919] hover:bg-[#EEF3F8] transition-colors"
            >
              <Users className="h-4 w-4 text-[#0A66C2]" />
              Manage Connections
            </Link>
            <Link
              to="/explore"
              className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[#191919] hover:bg-[#EEF3F8] transition-colors"
            >
              <Compass className="h-4 w-4 text-[#0A66C2]" />
              Lookup Users &amp; Posts
            </Link>
            <Link
              to="/settings"
              className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[#191919] hover:bg-[#EEF3F8] transition-colors"
            >
              <ShieldCheck className="h-4 w-4 text-[#0A66C2]" />
              Session &amp; Gateway Info
            </Link>
          </CardContent>
        </Card>
      </aside>

      {/* CENTER FEED: Composer + Aggregated Network Posts */}
      <section className="lg:col-span-6 space-y-3 min-w-0">
        <CreatePostCard />

        {/* Feed Scope & Sort Controls */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-1">
          <div className="flex items-center gap-1.5">
            <Button
              type="button"
              size="pill-sm"
              variant={scope === 'all' ? 'default' : 'outline-neutral'}
              onClick={() => setScope('all')}
            >
              All Network ({1 + connections.length})
            </Button>
            <Button
              type="button"
              size="pill-sm"
              variant={scope === 'mine' ? 'default' : 'outline-neutral'}
              onClick={() => setScope('mine')}
            >
              My Posts
            </Button>
          </div>

          <div className="flex items-center gap-1.5">
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={() =>
                setSortOrder((prev) => (prev === 'newest' ? 'oldest' : 'newest'))
              }
              className="h-8 text-xs"
            >
              <ArrowUpDown className="h-3.5 w-3.5" />
              {sortOrder === 'newest' ? 'Newest first' : 'Oldest first'}
            </Button>

            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={() => void refetchAll()}
              disabled={isFetching}
              className="h-8 text-xs"
              aria-label="Refresh feed"
            >
              <RefreshCw className={cn('h-3.5 w-3.5', isFetching && 'animate-spin')} />
              Refresh
            </Button>
          </div>
        </div>

        <PostList
          posts={posts}
          isLoading={isLoading}
          error={error}
          onRetry={() => void refetchAll()}
          emptyTitle={
            scope === 'mine'
              ? 'You have not published any posts yet'
              : 'Your network feed is quiet'
          }
          emptyDescription={
            scope === 'mine'
              ? 'Use the composer above to publish your first update with an image.'
              : 'Publish a post above or connect with users in My Network to see updates from your 1st-degree connections.'
          }
          emptyAction={
            <Button asChild variant="outline" size="pill-sm">
              <Link to="/network">Explore My Network</Link>
            </Button>
          }
        />
      </section>

      {/* RIGHT SIDEBAR: 2nd-Degree Discovery, Direct Lookups & Service Status */}
      <aside className="lg:col-span-3 space-y-3 lg:sticky lg:top-[76px]">
        <PeopleSuggestionsCard
          myUserId={user?.id}
          firstDegreeConnections={connections}
        />

        <Card>
          <CardHeader className="pb-2.5">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-semibold">Direct Backend Lookup</CardTitle>
              <Search className="h-4 w-4 text-[#5E5E5E]" />
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            <form onSubmit={handleLookupUser} className="space-y-1.5">
              <label
                htmlFor="quick-user-lookup"
                className="text-xs font-medium text-[#5E5E5E]"
              >
                Open User Profile by ID
              </label>
              <div className="flex gap-1.5">
                <Input
                  id="quick-user-lookup"
                  type="number"
                  min={1}
                  value={lookupUserId}
                  onChange={(e) => setLookupUserId(e.target.value)}
                  placeholder="User ID"
                  className="h-8 text-xs"
                />
                <Button
                  type="submit"
                  variant="secondary"
                  size="sm"
                  disabled={!lookupUserId}
                  className="h-8 px-3"
                >
                  Go
                </Button>
              </div>
            </form>

            <form onSubmit={handleLookupPost} className="space-y-1.5">
              <label
                htmlFor="quick-post-lookup"
                className="text-xs font-medium text-[#5E5E5E]"
              >
                Open Post by ID
              </label>
              <div className="flex gap-1.5">
                <Input
                  id="quick-post-lookup"
                  type="number"
                  min={1}
                  value={lookupPostId}
                  onChange={(e) => setLookupPostId(e.target.value)}
                  placeholder="Post ID"
                  className="h-8 text-xs"
                />
                <Button
                  type="submit"
                  variant="secondary"
                  size="sm"
                  disabled={!lookupPostId}
                  className="h-8 px-3"
                >
                  Go
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4 space-y-2.5">
            <div className="flex items-center gap-2">
              <Server className="h-4 w-4 text-[#0A66C2]" />
              <span className="text-xs font-semibold text-[#191919]">
                Gateway Services Active
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              <Badge variant="success">User Auth</Badge>
              <Badge variant="success">Posts &amp; Likes</Badge>
              <Badge variant="success">Neo4j Graph</Badge>
            </div>
            <p className="text-[11px] leading-relaxed text-[#5E5E5E]">
              Notifications run asynchronously via Kafka into PostgreSQL without a public REST endpoint yet.
            </p>
            <Link
              to="/settings"
              className="inline-block text-xs font-semibold text-[#0A66C2] hover:underline"
            >
              Inspect architecture &rarr;
            </Link>
          </CardContent>
        </Card>
      </aside>
    </div>
  );
}

