import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Compass, FileText, Search, UserPlus, Users } from 'lucide-react';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorBanner } from '@/components/common/ErrorBanner';
import { PersonCardSkeleton, PostCardSkeleton } from '@/components/common/LoadingSkeletons';
import { PersonCard } from '@/components/network/PersonCard';
import { PostCard } from '@/components/posts/PostCard';
import { PostList } from '@/components/posts/PostList';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuth } from '@/hooks/useAuth';
import { useFirstDegreeConnections, useSendConnectionRequest } from '@/hooks/useConnections';
import { useFeed } from '@/hooks/useFeed';
import { usePostById, useUserPosts } from '@/hooks/usePosts';
import { parseApiError } from '@/lib/error';
import { useAppSelector } from '@/store/hooks';

export function ExplorePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQ = searchParams.get('q') || '';
  const numericInitial = /^\d+$/.test(initialQ.trim()) ? Number(initialQ.trim()) : undefined;

  const { user } = useAuth();
  const peopleByUserId = useAppSelector((state) => state.networkCache.peopleByUserId);
  const { posts: feedPosts, connections } = useFeed();

  const [queryText, setQueryText] = useState(initialQ);
  const [targetUserIdInput, setTargetUserIdInput] = useState(
    numericInitial ? String(numericInitial) : ''
  );
  const [targetPostIdInput, setTargetPostIdInput] = useState(
    numericInitial ? String(numericInitial) : ''
  );
  const [activeUserId, setActiveUserId] = useState<number | undefined>(numericInitial);
  const [activePostId, setActivePostId] = useState<number | undefined>(numericInitial);

  useEffect(() => {
    const paramQ = searchParams.get('q') || '';
    setQueryText(paramQ);
    if (/^\d+$/.test(paramQ.trim())) {
      const id = Number(paramQ.trim());
      setTargetUserIdInput(String(id));
      setTargetPostIdInput(String(id));
      setActiveUserId(id);
      setActivePostId(id);
    }
  }, [searchParams]);

  const userPostsQuery = useUserPosts(activeUserId);
  const userConnectionsQuery = useFirstDegreeConnections(activeUserId);
  const postDetailQuery = usePostById(activePostId);
  const sendRequestMutation = useSendConnectionRequest();

  const connectedSet = useMemo(
    () => new Set(connections.map((c) => c.userId)),
    [connections]
  );

  const knownPeople = useMemo(() => Object.values(peopleByUserId), [peopleByUserId]);

  const filteredPeople = useMemo(() => {
    const q = queryText.trim().toLowerCase();
    if (!q) return knownPeople;
    return knownPeople.filter(
      (p) => p.name.toLowerCase().includes(q) || String(p.userId).includes(q)
    );
  }, [knownPeople, queryText]);

  const filteredPosts = useMemo(() => {
    const q = queryText.trim().toLowerCase();
    if (!q) return feedPosts;
    return feedPosts.filter(
      (p) =>
        p.content.toLowerCase().includes(q) ||
        String(p.id).includes(q) ||
        String(p.userId).includes(q)
    );
  }, [feedPosts, queryText]);

  const handleGlobalFilterSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = queryText.trim();
    if (trimmed) {
      setSearchParams({ q: trimmed });
    } else {
      setSearchParams({});
    }
  };

  const handleUserLookup = (e: FormEvent) => {
    e.preventDefault();
    const parsed = Number(targetUserIdInput);
    if (Number.isInteger(parsed) && parsed > 0) {
      setActiveUserId(parsed);
    }
  };

  const handlePostLookup = (e: FormEvent) => {
    e.preventDefault();
    const parsed = Number(targetPostIdInput);
    if (Number.isInteger(parsed) && parsed > 0) {
      setActivePostId(parsed);
    }
  };

  return (
    <div className="space-y-5">
      <Card>
        <CardContent className="p-5 space-y-4">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-xl font-bold text-[#191919] flex items-center gap-2">
                <Compass className="h-5 w-5 text-[#0A66C2]" />
                Search &amp; Backend Lookup
              </h1>
              <p className="mt-0.5 text-sm text-[#5E5E5E]">
                Filter discovered people &amp; posts, or query any User ID or Post ID directly from the API Gateway.
              </p>
            </div>
          </div>

          <form onSubmit={handleGlobalFilterSubmit} className="flex gap-2">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5E5E5E]" />
              <Input
                type="search"
                value={queryText}
                onChange={(e) => setQueryText(e.target.value)}
                placeholder="Filter loaded posts & people by keyword or enter a numeric ID..."
                className="pl-9"
              />
            </div>
            <Button type="submit">Search</Button>
          </form>
        </CardContent>
      </Card>

      <Tabs defaultValue={numericInitial ? 'user-lookup' : 'cached'} className="w-full">
        <TabsList className="grid w-full grid-cols-3 max-w-xl">
          <TabsTrigger value="cached">Loaded Matches</TabsTrigger>
          <TabsTrigger value="user-lookup">Lookup User ID</TabsTrigger>
          <TabsTrigger value="post-lookup">Lookup Post ID</TabsTrigger>
        </TabsList>

        {/* Tab 1: Client-side filter over fetched feed & people */}
        <TabsContent value="cached" className="space-y-5">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2">
                Discovered People
                <Badge variant="default">{filteredPeople.length}</Badge>
              </CardTitle>
              <CardDescription>
                Matches across your 1st-degree and 2nd-degree Neo4j network cache.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {filteredPeople.length === 0 ? (
                <EmptyState
                  icon={Users}
                  title="No matching people in local network cache"
                  description="Try the Lookup User ID tab to query a user's network and posts directly by numeric ID."
                />
              ) : (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {filteredPeople.map((person) => (
                    <PersonCard
                      key={person.userId}
                      person={person}
                      isSelf={person.userId === user?.id}
                      isConnected={connectedSet.has(person.userId)}
                    />
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2">
                Feed Posts
                <Badge variant="secondary">{filteredPosts.length}</Badge>
              </CardTitle>
              <CardDescription>
                Matches across posts published by you and your 1st-degree connections.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <PostList
                posts={filteredPosts}
                isLoading={false}
                emptyTitle="No matching posts"
                emptyDescription="Try another keyword or use Lookup Post ID to fetch any post directly from Posts Service."
              />
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tab 2: Direct Backend User ID Lookup */}
        <TabsContent value="user-lookup" className="space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle>Query User Posts &amp; Connections by ID</CardTitle>
              <CardDescription>
                Fetches <code className="rounded bg-[#EEF3F8] px-1 py-0.5">GET /posts/core/users/{'{userId}'}/allPosts</code> and{' '}
                <code className="rounded bg-[#EEF3F8] px-1 py-0.5">GET /connections/core/{'{userId}'}/first-degree</code>.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <form onSubmit={handleUserLookup} className="flex gap-2 max-w-md">
                <Input
                  type="number"
                  min={1}
                  value={targetUserIdInput}
                  onChange={(e) => setTargetUserIdInput(e.target.value)}
                  placeholder="Enter numeric User ID (e.g. 2)"
                />
                <Button type="submit" disabled={!targetUserIdInput}>
                  Fetch User
                </Button>
              </form>

              {activeUserId && (
                <div className="space-y-4 pt-2 border-t border-black/[0.06]">
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#F8FAFC] p-4 border border-black/[0.06]">
                    <div>
                      <p className="text-base font-semibold text-[#191919]">
                        {peopleByUserId[String(activeUserId)]?.name || `User #${activeUserId}`}
                      </p>
                      <p className="text-xs text-[#5E5E5E]">
                        User ID #{activeUserId} &middot;{' '}
                        {userConnectionsQuery.data?.length ?? 0} connections &middot;{' '}
                        {userPostsQuery.data?.length ?? 0} posts
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <Button asChild variant="outline-neutral" size="pill-sm">
                        <Link to={`/profile/${activeUserId}`}>Open Full Profile</Link>
                      </Button>
                      {activeUserId !== user?.id && !connectedSet.has(activeUserId) && (
                        <Button
                          type="button"
                          size="pill-sm"
                          disabled={sendRequestMutation.isPending}
                          onClick={() => sendRequestMutation.mutate({ userId: activeUserId })}
                        >
                          <UserPlus className="h-3.5 w-3.5" />
                          Connect
                        </Button>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
                    <div className="lg:col-span-7 space-y-3">
                      <h3 className="text-sm font-semibold text-[#191919]">User Posts</h3>
                      <PostList
                        posts={userPostsQuery.data ?? []}
                        isLoading={userPostsQuery.isLoading}
                        error={userPostsQuery.error}
                        onRetry={() => void userPostsQuery.refetch()}
                        emptyTitle={`No posts for User #${activeUserId}`}
                        emptyDescription="This user has not published any posts yet."
                      />
                    </div>

                    <div className="lg:col-span-5 space-y-3">
                      <h3 className="text-sm font-semibold text-[#191919]">
                        User&apos;s 1st-Degree Network
                      </h3>
                      {userConnectionsQuery.isLoading ? (
                        <PersonCardSkeleton />
                      ) : userConnectionsQuery.isError ? (
                        <ErrorBanner
                          message={parseApiError(userConnectionsQuery.error).message}
                          onRetry={() => void userConnectionsQuery.refetch()}
                        />
                      ) : (userConnectionsQuery.data?.length ?? 0) === 0 ? (
                        <EmptyState
                          icon={Users}
                          title="No connections"
                          description="No 1st-degree connections found for this user."
                        />
                      ) : (
                        <div className="space-y-2.5">
                          {userConnectionsQuery.data?.map((person) => (
                            <PersonCard
                              key={person.userId}
                              person={person}
                              isSelf={person.userId === user?.id}
                              isConnected={connectedSet.has(person.userId)}
                            />
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tab 3: Direct Backend Post ID Lookup */}
        <TabsContent value="post-lookup" className="space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle>Fetch Single Post by ID</CardTitle>
              <CardDescription>
                Fetches <code className="rounded bg-[#EEF3F8] px-1 py-0.5">GET /posts/core/{'{postId}'}</code> directly from Posts Service.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <form onSubmit={handlePostLookup} className="flex gap-2 max-w-md">
                <Input
                  type="number"
                  min={1}
                  value={targetPostIdInput}
                  onChange={(e) => setTargetPostIdInput(e.target.value)}
                  placeholder="Enter numeric Post ID (e.g. 1)"
                />
                <Button type="submit" disabled={!targetPostIdInput}>
                  Fetch Post
                </Button>
              </form>

              {activePostId ? (
                postDetailQuery.isLoading ? (
                  <PostCardSkeleton />
                ) : postDetailQuery.isError ? (
                  <ErrorBanner
                    title={`Post #${activePostId} unavailable`}
                    message={parseApiError(postDetailQuery.error).message}
                    onRetry={() => void postDetailQuery.refetch()}
                  />
                ) : postDetailQuery.data ? (
                  <PostCard post={postDetailQuery.data} />
                ) : null
              ) : (
                <EmptyState
                  icon={FileText}
                  title="Enter a Post ID"
                  description="Provide any numeric Post ID to retrieve its details and interact with it."
                />
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

