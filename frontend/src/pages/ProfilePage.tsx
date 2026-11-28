import { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Check,
  Info,
  Loader2,
  Mail,
  UserCheck,
  UserPlus,
  Users,
  UserX,
} from 'lucide-react';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorBanner } from '@/components/common/ErrorBanner';
import { PersonCardSkeleton } from '@/components/common/LoadingSkeletons';
import { UserAvatar } from '@/components/common/UserAvatar';
import { PersonCard } from '@/components/network/PersonCard';
import { CreatePostCard } from '@/components/posts/CreatePostCard';
import { PostList } from '@/components/posts/PostList';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuth } from '@/hooks/useAuth';
import {
  useAcceptConnectionRequest,
  useFirstDegreeConnections,
  useRejectConnectionRequest,
  useSendConnectionRequest,
} from '@/hooks/useConnections';
import { useUserPosts } from '@/hooks/usePosts';
import { parseApiError } from '@/lib/error';
import { useAppSelector } from '@/store/hooks';

export function ProfilePage() {
  const { userId: paramUserId } = useParams<{ userId?: string }>();
  const { user } = useAuth();
  const namesById = useAppSelector((state) => state.auth.namesById);
  const peopleByUserId = useAppSelector((state) => state.networkCache.peopleByUserId);

  const parsedParamId = paramUserId ? Number(paramUserId) : undefined;
  const targetUserId =
    parsedParamId && Number.isInteger(parsedParamId) && parsedParamId > 0
      ? parsedParamId
      : user?.id;

  const isOwnProfile = Boolean(user && targetUserId === user.id);

  const myConnectionsQuery = useFirstDegreeConnections(user?.id);
  const targetConnectionsQuery = useFirstDegreeConnections(targetUserId);
  const targetPostsQuery = useUserPosts(targetUserId);

  const sendRequestMutation = useSendConnectionRequest();
  const acceptRequestMutation = useAcceptConnectionRequest();
  const rejectRequestMutation = useRejectConnectionRequest();

  const myConnectionIds = useMemo(
    () => new Set((myConnectionsQuery.data ?? []).map((p) => p.userId)),
    [myConnectionsQuery.data]
  );

  const isConnected = targetUserId ? myConnectionIds.has(targetUserId) : false;

  const resolvedName =
    (isOwnProfile ? user?.name : undefined) ||
    (targetUserId ? namesById[String(targetUserId)] : undefined) ||
    (targetUserId ? peopleByUserId[String(targetUserId)]?.name : undefined) ||
    (targetUserId ? `User #${targetUserId}` : 'Member');

  if (!targetUserId) {
    return (
      <ErrorBanner
        title="Invalid Profile ID"
        message="The requested user ID is invalid."
      />
    );
  }

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 items-start">
      {/* Main Profile Column */}
      <div className="lg:col-span-8 space-y-4">
        <Card className="overflow-hidden">
          {/* Cover Strip */}
          <div className="h-32 sm:h-40 bg-[#0A66C2]/15 border-b border-black/[0.06] relative">
            <div className="absolute inset-0 bg-[radial-gradient(#0A66C2_1px,transparent_1px)] [background-size:18px_18px] opacity-25" />
          </div>

          <CardContent className="px-5 pb-6 pt-0">
            <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
              <div className="-mt-12 sm:-mt-14 flex items-end gap-4">
                <div className="rounded-full ring-4 ring-white bg-white">
                  <UserAvatar name={resolvedName} userId={targetUserId} size="xl" />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 sm:pt-3">
                {isOwnProfile ? (
                  <Button asChild variant="outline-neutral" size="pill-sm">
                    <Link to="/settings">Session &amp; Account Settings</Link>
                  </Button>
                ) : isConnected ? (
                  <Badge variant="success" className="px-3 py-1 text-xs">
                    <Check className="h-3.5 w-3.5" />
                    1st-Degree Connection
                  </Badge>
                ) : (
                  <>
                    <Button
                      type="button"
                      size="pill-sm"
                      disabled={sendRequestMutation.isPending}
                      onClick={() =>
                        sendRequestMutation.mutate({
                          userId: targetUserId,
                          name: resolvedName,
                        })
                      }
                    >
                      {sendRequestMutation.isPending ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <UserPlus className="h-3.5 w-3.5" />
                      )}
                      Connect
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="pill-sm"
                      disabled={acceptRequestMutation.isPending}
                      onClick={() =>
                        acceptRequestMutation.mutate({
                          userId: targetUserId,
                          name: resolvedName,
                        })
                      }
                    >
                      <UserCheck className="h-3.5 w-3.5" />
                      Accept Request
                    </Button>
                    <Button
                      type="button"
                      variant="outline-neutral"
                      size="pill-sm"
                      disabled={rejectRequestMutation.isPending}
                      onClick={() =>
                        rejectRequestMutation.mutate({
                          userId: targetUserId,
                          name: resolvedName,
                        })
                      }
                    >
                      <UserX className="h-3.5 w-3.5" />
                      Reject
                    </Button>
                  </>
                )}
              </div>
            </div>

            <div className="mt-4">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-bold text-[#191919]">{resolvedName}</h1>
                <Badge variant="outline">User ID #{targetUserId}</Badge>
                {isOwnProfile && <Badge variant="default">You</Badge>}
              </div>

              {isOwnProfile && user?.email && (
                <p className="mt-1.5 inline-flex items-center gap-1.5 text-sm text-[#5E5E5E]">
                  <Mail className="h-4 w-4 text-[#0A66C2]" />
                  {user.email}
                </p>
              )}

              <div className="mt-3 flex flex-wrap items-center gap-4 text-sm">
                <span className="font-semibold text-[#0A66C2]">
                  {targetConnectionsQuery.data?.length ?? 0}{' '}
                  <span className="font-normal text-[#5E5E5E]">connections</span>
                </span>
                <span className="font-semibold text-[#191919]">
                  {targetPostsQuery.data?.length ?? 0}{' '}
                  <span className="font-normal text-[#5E5E5E]">posts</span>
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        {isOwnProfile && <CreatePostCard />}

        <Tabs defaultValue="posts" className="w-full">
          <TabsList className="grid w-full grid-cols-2 max-w-xs">
            <TabsTrigger value="posts">
              Posts ({targetPostsQuery.data?.length ?? 0})
            </TabsTrigger>
            <TabsTrigger value="connections">
              Connections ({targetConnectionsQuery.data?.length ?? 0})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="posts">
            <PostList
              posts={targetPostsQuery.data ?? []}
              isLoading={targetPostsQuery.isLoading}
              error={targetPostsQuery.error}
              onRetry={() => void targetPostsQuery.refetch()}
              emptyTitle={
                isOwnProfile
                  ? 'You have not published any posts yet'
                  : `${resolvedName} has not published any posts yet`
              }
              emptyDescription="Posts created in Posts Service appear here."
            />
          </TabsContent>

          <TabsContent value="connections">
            {targetConnectionsQuery.isLoading ? (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <PersonCardSkeleton />
                <PersonCardSkeleton />
              </div>
            ) : targetConnectionsQuery.isError ? (
              <ErrorBanner
                message={parseApiError(targetConnectionsQuery.error).message}
                onRetry={() => void targetConnectionsQuery.refetch()}
              />
            ) : (targetConnectionsQuery.data?.length ?? 0) === 0 ? (
              <EmptyState
                icon={Users}
                title="No 1st-degree connections yet"
                description="Connections established in Connections Service will appear here."
              />
            ) : (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {targetConnectionsQuery.data?.map((person) => (
                  <PersonCard
                    key={person.userId}
                    person={person}
                    isSelf={person.userId === user?.id}
                    isConnected={myConnectionIds.has(person.userId)}
                  />
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>

      {/* Right Profile Sidebar */}
      <aside className="lg:col-span-4 space-y-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm">
              <Info className="h-4 w-4 text-[#0A66C2]" />
              Backend Profile Schema
            </CardTitle>
            <CardDescription className="text-xs">
              Direct mapping to your Spring Boot services
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2.5 text-xs text-[#5E5E5E] leading-relaxed">
            <p>
              In the current <code className="rounded bg-[#EEF3F8] px-1 py-0.5">userService</code>, the{' '}
              <code className="rounded bg-[#EEF3F8] px-1 py-0.5">User</code> entity stores{' '}
              <strong className="text-[#191919]">id</strong>,{' '}
              <strong className="text-[#191919]">name</strong>, and{' '}
              <strong className="text-[#191919]">email</strong>.
            </p>
            <p>
              Extended fields (headline, about bio, experience, education, skills, cover/avatar URLs, and profile update endpoints) are not currently exposed by the backend, so only real backend-backed profile data is shown here.
            </p>
          </CardContent>
        </Card>
      </aside>
    </div>
  );
}

