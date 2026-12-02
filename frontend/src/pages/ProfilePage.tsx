import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  BadgeCheck,
  Check,
  Compass,
  Copy,
  FileText,
  Home,
  Pencil,
  RefreshCw,
  Settings,
  UserCheck,
  UserPlus,
  Users,
  UserX,
} from 'lucide-react';
import { toast } from 'sonner';
import { EmptyState } from '@/components/common/EmptyState';
import { UserAvatar } from '@/components/common/UserAvatar';
import { PeopleSuggestionsCard } from '@/components/network/PeopleSuggestionsCard';
import { PersonCard } from '@/components/network/PersonCard';
import { CreatePostCard } from '@/components/posts/CreatePostCard';
import { PostList } from '@/components/posts/PostList';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuth } from '@/hooks/useAuth';
import {
  useAcceptConnectionRequest,
  useFirstDegreeConnections,
  useRejectConnectionRequest,
  useSendConnectionRequest,
} from '@/hooks/useConnections';
import { useUserPosts } from '@/hooks/usePosts';
import { useMemberProfile } from '@/hooks/useUsers';
import { parseApiError } from '@/lib/error';
import { useAppSelector } from '@/store/hooks';

export function ProfilePage() {
  const { userId } = useParams<{ userId?: string }>();
  const navigate = useNavigate();
  const { user, likedPostIds } = useAuth();
  const namesById = useAppSelector((state) => state.auth.namesById);
  const peopleByUserId = useAppSelector((state) => state.networkCache.peopleByUserId);

  const [activeTab, setActiveTab] = useState<'posts' | 'connections'>('posts');
  const [copiedLink, setCopiedLink] = useState(false);

  const parsedUserId = userId !== undefined ? Number(userId) : user?.id;
  const isValidId =
    typeof parsedUserId === 'number' && Number.isInteger(parsedUserId) && parsedUserId > 0;
  const targetUserId = isValidId ? parsedUserId : undefined;
  const isOwnProfile = Boolean(targetUserId && user?.id === targetUserId);

  const myConnectionsQuery = useFirstDegreeConnections(user?.id);
  const memberProfileQuery = useMemberProfile(targetUserId);
  const profileConnectionsQuery = useFirstDegreeConnections(targetUserId);
  const profilePostsQuery = useUserPosts(targetUserId);

  const sendRequestMutation = useSendConnectionRequest();
  const acceptMutation = useAcceptConnectionRequest();
  const rejectMutation = useRejectConnectionRequest();

  const myConnections = myConnectionsQuery.data ?? [];
  const profileConnections = profileConnectionsQuery.data ?? [];
  const profilePosts = profilePostsQuery.data ?? [];

  const connectedPerson = useMemo(
    () =>
      targetUserId
        ? myConnections.find((person) => person.userId === targetUserId)
        : undefined,
    [myConnections, targetUserId]
  );

  const isConnected = Boolean(connectedPerson);

  const mutualConnections = useMemo(() => {
    if (isOwnProfile || !targetUserId || myConnections.length === 0) return [];
    const mySet = new Set(myConnections.map((p) => p.userId));
    return profileConnections.filter(
      (p) => p.userId !== user?.id && p.userId !== targetUserId && mySet.has(p.userId)
    );
  }, [isOwnProfile, targetUserId, myConnections, profileConnections, user?.id]);

  if (!targetUserId) {
    return (
      <div className="mx-auto max-w-xl py-8">
        <EmptyState
          icon={AlertCircle}
          title="Invalid member profile"
          description="The requested member ID could not be resolved."
          action={
            <Button asChild variant="default" size="sm">
              <Link to="/home">
                <Home className="h-4 w-4" />
                Back to Home
              </Link>
            </Button>
          }
        />
      </div>
    );
  }

  const memberNotFound =
    !isOwnProfile &&
    memberProfileQuery.isError &&
    parseApiError(memberProfileQuery.error).statusCode === 404;

  if (memberNotFound) {
    return (
      <div className="mx-auto max-w-xl py-8">
        <EmptyState
          icon={AlertCircle}
          title={`Member #${targetUserId} not found`}
          description="No LinkSphere member exists with that ID."
          action={
            <>
              <Button asChild variant="default" size="sm">
                <Link to="/explore">
                  <Compass className="h-4 w-4" />
                  Search members
                </Link>
              </Button>
              <Button asChild variant="soft" size="sm">
                <Link to="/home">
                  <Home className="h-4 w-4" />
                  Back to Home
                </Link>
              </Button>
            </>
          }
        />
      </div>
    );
  }

  const cachedPerson = peopleByUserId[targetUserId];
  const profileName =
    (isOwnProfile ? user?.name : undefined) ||
    memberProfileQuery.data?.name ||
    connectedPerson?.name ||
    cachedPerson?.name ||
    namesById[targetUserId] ||
    `Member #${targetUserId}`;

  const profilePath = `/profile/${targetUserId}`;
  const fullProfileUrl = `${window.location.origin}${profilePath}`;

  const handleCopyProfileLink = async () => {
    try {
      await navigator.clipboard.writeText(fullProfileUrl);
      setCopiedLink(true);
      toast.success('Profile link copied to clipboard.');
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      toast.error('Could not copy link automatically.');
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_328px] lg:items-start">
      {/* Left Main Profile Column */}
      <div className="space-y-4">
        {/* Hero Profile Card */}
        <Card className="overflow-hidden">
          {/* Blue Horizon Cover */}
          <div
            className="relative h-[184px] overflow-hidden sm:h-[208px]"
            style={{
              background: 'linear-gradient(126.87deg, #102B50 0%, #296ED2 71.43%)',
            }}
          >
            {/* Concentric Subtle Horizon Rings */}
            <div className="pointer-events-none absolute -right-24 -top-24 h-[410px] w-[410px] rounded-full border border-[#79ABEF]/20" />
            <div className="pointer-events-none absolute -right-6 -top-12 h-[270px] w-[270px] rounded-full border border-[#79ABEF]/25" />

            <div className="relative z-10 flex h-full items-start justify-between px-6 pt-6 sm:px-8 sm:pt-7">
              <div className="max-w-lg">
                <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#B7D2FF]">
                  Build. Connect. Grow.
                </p>
                <p className="mt-1.5 text-[22px] font-bold leading-snug tracking-[-0.02em] text-white sm:text-[26px]">
                  Turning ideas into impact.
                </p>
              </div>

              {isOwnProfile ? (
                <Link
                  to="/settings"
                  className="inline-flex items-center gap-1.5 rounded-[9px] bg-[#EBF2FF] px-3.5 py-2 text-[12.5px] font-semibold text-[#17283F] shadow-sm transition-colors hover:bg-white"
                >
                  <Settings className="h-3.5 w-3.5 text-[#1766DF]" />
                  Account settings
                </Link>
              ) : (
                <span className="rounded-[9px] bg-white/15 px-3 py-1.5 text-[12px] font-semibold text-white backdrop-blur-sm">
                  Member #{targetUserId}
                </span>
              )}
            </div>
          </div>

          {/* Identity & Actions */}
          <CardContent className="px-6 pb-6 pt-0 sm:px-8">
            <div className="-mt-14 mb-3 flex items-end justify-between gap-4">
              <UserAvatar
                name={profileName}
                userId={targetUserId}
                size="xl"
                className="relative z-10 h-24 w-24 text-2xl ring-4 ring-white shadow-md sm:h-28 sm:w-28 sm:text-3xl"
              />

              {isOwnProfile ? (
                <Button asChild variant="soft" size="sm" className="gap-1.5">
                  <Link to="/settings">
                    <Pencil className="h-3.5 w-3.5" />
                    Update display name
                  </Link>
                </Button>
              ) : (
                <Button
                  type="button"
                  variant="soft"
                  size="sm"
                  onClick={handleCopyProfileLink}
                  className="gap-1.5"
                >
                  {copiedLink ? (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      Share profile
                    </>
                  )}
                </Button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-[26px] font-bold leading-tight tracking-[-0.02em] text-[#17283F]">
                {profileName}
              </h1>
              {(isOwnProfile || isConnected) && (
                <BadgeCheck
                  className="h-5 w-5 shrink-0 text-[#1766DF]"
                  aria-label="Verified member"
                />
              )}
            </div>

            <p className="mt-1 text-[14px] text-[#6B788B]">
              {isOwnProfile && user?.email ? (
                <>
                  <span>{user.email}</span>
                  <span className="mx-1.5">&middot;</span>
                  <span>Member ID #{targetUserId}</span>
                </>
              ) : (
                <>
                  <span>Member ID #{targetUserId}</span>
                  {isConnected && (
                    <>
                      <span className="mx-1.5">&middot;</span>
                      <span>1st-degree connection</span>
                    </>
                  )}
                  {!isConnected && mutualConnections.length > 0 && (
                    <>
                      <span className="mx-1.5">&middot;</span>
                      <span>
                        {mutualConnections.length} mutual{' '}
                        {mutualConnections.length === 1 ? 'connection' : 'connections'}
                      </span>
                    </>
                  )}
                </>
              )}
            </p>

            <div className="mt-2.5 flex flex-wrap items-center gap-3 text-[13.5px]">
              <button
                type="button"
                onClick={() => setActiveTab('connections')}
                className="font-semibold text-[#1766DF] transition-colors hover:underline"
              >
                {profileConnections.length}{' '}
                {profileConnections.length === 1 ? 'connection' : 'connections'}
              </button>
              <span className="text-[#E5EAF1]">&bull;</span>
              <button
                type="button"
                onClick={() => setActiveTab('posts')}
                className="font-medium text-[#6B788B] transition-colors hover:text-[#17283F]"
              >
                {profilePosts.length} {profilePosts.length === 1 ? 'post' : 'posts'}
              </button>
            </div>

            {/* Action Pills Row */}
            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              {isOwnProfile ? (
                <>
                  <Button asChild size="sm" className="gap-1.5 px-4">
                    <Link to="/network">
                      <Users className="h-4 w-4" />
                      Grow network
                    </Link>
                  </Button>
                  <Button asChild variant="soft" size="sm" className="gap-1.5 px-4">
                    <Link to="/explore">
                      <Compass className="h-4 w-4" />
                      Explore members
                    </Link>
                  </Button>
                  <Button
                    type="button"
                    variant="soft"
                    size="sm"
                    onClick={handleCopyProfileLink}
                    className="gap-1.5 px-4"
                  >
                    {copiedLink ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                    {copiedLink ? 'Link copied' : 'Copy profile link'}
                  </Button>
                </>
              ) : isConnected ? (
                <>
                  <Badge variant="success" className="px-3 py-1.5 text-[12.5px]">
                    1st-degree connection
                  </Badge>
                  <Button asChild variant="soft" size="sm" className="gap-1.5">
                    <Link to="/network">
                      <Users className="h-4 w-4" />
                      View my network
                    </Link>
                  </Button>
                </>
              ) : (
                <>
                  <Button
                    type="button"
                    size="sm"
                    disabled={sendRequestMutation.isPending}
                    onClick={() =>
                      sendRequestMutation.mutate({ userId: targetUserId, name: profileName })
                    }
                    className="gap-1.5 px-4"
                  >
                    <UserPlus className="h-4 w-4" />
                    {sendRequestMutation.isPending ? 'Sending...' : 'Connect'}
                  </Button>
                  <Button
                    type="button"
                    variant="soft"
                    size="sm"
                    disabled={acceptMutation.isPending}
                    onClick={() =>
                      acceptMutation.mutate({ userId: targetUserId, name: profileName })
                    }
                    className="gap-1.5 px-4"
                  >
                    <UserCheck className="h-4 w-4" />
                    Accept invitation
                  </Button>
                  <Button
                    type="button"
                    variant="outline-neutral"
                    size="sm"
                    disabled={rejectMutation.isPending}
                    onClick={() =>
                      rejectMutation.mutate({ userId: targetUserId, name: profileName })
                    }
                    className="gap-1.5 px-4"
                  >
                    <UserX className="h-4 w-4" />
                    Ignore
                  </Button>
                </>
              )}
            </div>
          </CardContent>
        </Card>

        {isOwnProfile && <CreatePostCard />}

        {/* Activity Tabs */}
        <Card>
          <CardContent className="p-5 sm:p-6">
            <Tabs
              value={activeTab}
              onValueChange={(val) => setActiveTab(val as 'posts' | 'connections')}
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <TabsList>
                  <TabsTrigger value="posts" className="gap-1.5">
                    <FileText className="h-3.5 w-3.5" />
                    Posts ({profilePosts.length})
                  </TabsTrigger>
                  <TabsTrigger value="connections" className="gap-1.5">
                    <Users className="h-3.5 w-3.5" />
                    Connections ({profileConnections.length})
                  </TabsTrigger>
                </TabsList>

                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    profilePostsQuery.refetch();
                    profileConnectionsQuery.refetch();
                  }}
                  className="gap-1.5 text-[12px] text-[#6B788B] hover:text-[#17283F]"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  Refresh
                </Button>
              </div>

              <TabsContent value="posts" className="mt-5">
                <PostList
                  posts={profilePosts}
                  isLoading={profilePostsQuery.isLoading}
                  error={profilePostsQuery.error}
                  onRetry={profilePostsQuery.refetch}
                  emptyTitle={
                    isOwnProfile ? "You haven't published a post yet" : 'No posts published yet'
                  }
                  emptyDescription={
                    isOwnProfile
                      ? 'Share a milestone or photo above so your connections can follow your updates.'
                      : `${profileName} hasn't shared any updates yet.`
                  }
                />
              </TabsContent>

              <TabsContent value="connections" className="mt-5">
                {profileConnectionsQuery.isLoading ? (
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {[1, 2, 3, 4].map((idx) => (
                      <div
                        key={idx}
                        className="h-[88px] animate-pulse rounded-2xl border border-[#E5EAF1] bg-[#F4F7FB]"
                      />
                    ))}
                  </div>
                ) : profileConnectionsQuery.error ? (
                  <EmptyState
                    icon={AlertCircle}
                    title="Unable to load connections"
                    description={parseApiError(profileConnectionsQuery.error).message}
                    action={
                      <Button
                        type="button"
                        variant="soft"
                        size="sm"
                        onClick={() => profileConnectionsQuery.refetch()}
                      >
                        Retry
                      </Button>
                    }
                  />
                ) : profileConnections.length === 0 ? (
                  <EmptyState
                    icon={Users}
                    title="No connections yet"
                    description={
                      isOwnProfile
                        ? 'Connect with peers in My network to grow your circle.'
                        : `${profileName} does not have any listed connections yet.`
                    }
                    action={
                      isOwnProfile ? (
                        <Button asChild variant="soft" size="sm">
                          <Link to="/network">Find connections</Link>
                        </Button>
                      ) : undefined
                    }
                  />
                ) : (
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {profileConnections.map((person) => {
                      const viewerConnected = myConnections.some(
                        (mine) => mine.userId === person.userId
                      );
                      return (
                        <PersonCard
                          key={person.userId}
                          person={person}
                          variant="compact"
                          isSelf={person.userId === user?.id}
                          isConnected={viewerConnected}
                          onExploreNetwork={(p) => navigate(`/profile/${p.userId}`)}
                        />
                      );
                    })}
                  </div>
                )}
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>

      {/* Right Rail */}
      <aside className="space-y-4">
        {/* Analytics / Activity Card */}
        <Card>
          <CardContent className="p-5 sm:p-6">
            <h2 className="text-[16px] font-bold text-[#17283F]">
              {isOwnProfile ? 'Your activity' : 'Member snapshot'}
            </h2>
            <p className="mt-0.5 text-[12.5px] text-[#6B788B]">
              {isOwnProfile ? 'Live totals on your account' : 'Network & post activity'}
            </p>

            <div className="mt-4 grid grid-cols-2 gap-4">
              <div>
                <p className="text-[28px] font-bold leading-none tracking-[-0.02em] text-[#17283F]">
                  {profileConnections.length}
                </p>
                <p className="mt-1.5 text-[12px] text-[#6B788B]">Connections</p>
              </div>
              <div>
                <p className="text-[28px] font-bold leading-none tracking-[-0.02em] text-[#17283F]">
                  {profilePosts.length}
                </p>
                <p className="mt-1.5 text-[12px] text-[#6B788B]">Posts shared</p>
              </div>
            </div>

            {isOwnProfile ? (
              <div className="mt-4 flex items-center justify-between border-t border-[#E5EAF1] pt-3.5 text-[12.5px]">
                <span className="text-[#6B788B]">Posts liked</span>
                <span className="font-bold text-[#1766DF]">{likedPostIds.length}</span>
              </div>
            ) : (
              <div className="mt-4 flex items-center justify-between border-t border-[#E5EAF1] pt-3.5 text-[12.5px]">
                <span className="text-[#6B788B]">Mutual connections</span>
                <span className="font-bold text-[#1766DF]">{mutualConnections.length}</span>
              </div>
            )}

            <Link
              to="/network"
              className="mt-3.5 inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#1766DF] transition-colors hover:text-[#1254B8]"
            >
              {isOwnProfile ? 'Manage your network' : 'Explore your network'}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </CardContent>
        </Card>

        {/* People You May Know */}
        <PeopleSuggestionsCard
          myUserId={user?.id}
          firstDegreeConnections={myConnections}
          title="People you may know"
          subtitle="Suggested from your network"
          limit={4}
        />

        {/* Public Profile Share Card */}
        <Card>
          <CardContent className="p-5 sm:p-6">
            <h2 className="text-[15px] font-bold text-[#17283F]">
              {isOwnProfile ? 'Your public profile' : 'Profile link'}
            </h2>
            <p className="mt-1 text-[12px] text-[#6B788B]">
              Share a direct link to this member&apos;s page on LinkSphere.
            </p>
            <div className="mt-3 flex items-center justify-between gap-2 rounded-xl bg-[#F4F7FB] px-3 py-2.5">
              <span className="truncate text-[12.5px] font-medium text-[#1766DF]">
                linksphere{profilePath}
              </span>
              <button
                type="button"
                onClick={handleCopyProfileLink}
                className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[#1766DF] transition-colors hover:bg-[#EBF2FF]"
                aria-label="Copy profile link"
              >
                {copiedLink ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              </button>
            </div>
          </CardContent>
        </Card>
      </aside>
    </div>
  );
}
