import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Compass,
  FileText,
  Hash,
  Loader2,
  Plus,
  Search,
  User,
  Users,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { EmptyState } from '@/components/common/EmptyState';
import { UserAvatar } from '@/components/common/UserAvatar';
import { PersonCard } from '@/components/network/PersonCard';
import { PostCard } from '@/components/posts/PostCard';
import { PostList } from '@/components/posts/PostList';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/hooks/useAuth';
import {
  useFirstDegreeConnections,
  useSecondDegreeSuggestions,
  useSendConnectionRequest,
} from '@/hooks/useConnections';
import { useFeed } from '@/hooks/useFeed';
import { usePostById, useSearchPosts, useUserPosts } from '@/hooks/usePosts';
import { useMemberProfile, useSearchMembers } from '@/hooks/useUsers';
import { parseApiError } from '@/lib/error';
import { cn } from '@/lib/utils';
import { useAppSelector } from '@/store/hooks';
import type { Person } from '@/types/connection.types';
import type { PostDto } from '@/types/post.types';
import { formatRelativeTime } from '@/utils/formatters';

type ExploreTab = 'all' | 'people' | 'posts' | 'member-id' | 'post-id';

interface SearchablePerson {
  person: Person;
  degree: '1st' | '2nd' | 'other';
  mutualCount: number;
}

export function ExplorePage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const urlQuery = searchParams.get('q') ?? '';

  const { user, likedPostIds } = useAuth();
  const namesById = useAppSelector((state) => state.auth.namesById);
  const peopleByUserId = useAppSelector((state) => state.networkCache.peopleByUserId);

  const [searchInput, setSearchInput] = useState(urlQuery);
  const [activeTab, setActiveTab] = useState<ExploreTab>('all');

  // Filter controls
  const [includeFirstDegree, setIncludeFirstDegree] = useState(true);
  const [includeSecondDegree, setIncludeSecondDegree] = useState(true);
  const [includeOtherKnown, setIncludeOtherKnown] = useState(true);
  const [postSort, setPostSort] = useState<'newest' | 'oldest'>('newest');
  const [onlyMyPosts, setOnlyMyPosts] = useState(false);

  // Direct ID lookup controls
  const [memberLookupInput, setMemberLookupInput] = useState('');
  const [activeMemberLookupId, setActiveMemberLookupId] = useState<number | undefined>(undefined);
  const [postLookupInput, setPostLookupInput] = useState('');
  const [activePostLookupId, setActivePostLookupId] = useState<number | undefined>(undefined);

  // Quick right-rail jump
  const [quickMemberInput, setQuickMemberInput] = useState('');
  const [quickPostInput, setQuickPostInput] = useState('');

  // Track Connect requests initiated from list rows
  const [requestedIds, setRequestedIds] = useState<number[]>([]);
  const sendConnectMutation = useSendConnectionRequest();

  useEffect(() => {
    setSearchInput(urlQuery);
  }, [urlQuery]);

  const activeQuery = searchInput.trim();
  const numericCandidate = Number(activeQuery);
  const isNumericQuery =
    activeQuery.length > 0 && Number.isInteger(numericCandidate) && numericCandidate > 0;

  const { posts, connections, isLoading: feedLoading, error: feedError, refetchAll } = useFeed(
    postSort,
    onlyMyPosts ? 'mine' : 'all'
  );
  const suggestionsQuery = useSecondDegreeSuggestions(user?.id, connections);
  const myConnectionsQuery = useFirstDegreeConnections(user?.id);
  useSearchMembers('', Boolean(user?.id));
  const globalMembersQuery = useSearchMembers(activeQuery, Boolean(user?.id));
  const globalPostsQuery = useSearchPosts(activeQuery, Boolean(user?.id));
  const lookupMemberProfileQuery = useMemberProfile(activeMemberLookupId);
  const lookupUserConnectionsQuery = useFirstDegreeConnections(activeMemberLookupId);
  const lookupUserPostsQuery = useUserPosts(activeMemberLookupId);
  const lookupPostQuery = usePostById(activePostLookupId);

  const allPeople = useMemo<SearchablePerson[]>(() => {
    const map = new Map<number, SearchablePerson>();

    for (const conn of connections) {
      if (conn.userId !== user?.id) {
        map.set(conn.userId, { person: conn, degree: '1st', mutualCount: 0 });
      }
    }

    for (const suggestion of suggestionsQuery.suggestions) {
      if (suggestion.person.userId !== user?.id && !map.has(suggestion.person.userId)) {
        map.set(suggestion.person.userId, {
          person: suggestion.person,
          degree: '2nd',
          mutualCount: suggestion.mutualConnections.length,
        });
      }
    }

    for (const member of globalMembersQuery.data ?? []) {
      if (member.userId !== user?.id && !map.has(member.userId)) {
        map.set(member.userId, {
          person: member,
          degree: 'other',
          mutualCount: 0,
        });
      }
    }

    for (const cached of Object.values(peopleByUserId)) {
      if (cached.userId !== user?.id && !map.has(cached.userId)) {
        map.set(cached.userId, {
          person: cached,
          degree: 'other',
          mutualCount: 0,
        });
      }
    }

    return Array.from(map.values());
  }, [
    connections,
    suggestionsQuery.suggestions,
    globalMembersQuery.data,
    peopleByUserId,
    user?.id,
  ]);

  const filteredPeople = useMemo(() => {
    const q = activeQuery.toLowerCase();
    return allPeople.filter((entry) => {
      if (entry.degree === '1st' && !includeFirstDegree) return false;
      if (entry.degree === '2nd' && !includeSecondDegree) return false;
      if (entry.degree === 'other' && !includeOtherKnown) return false;
      if (!q) return true;
      return (
        entry.person.name.toLowerCase().includes(q) ||
        String(entry.person.userId).includes(q)
      );
    });
  }, [
    allPeople,
    activeQuery,
    includeFirstDegree,
    includeSecondDegree,
    includeOtherKnown,
  ]);

  const resolveAuthorName = (authorId: number): string => {
    if (user?.id === authorId && user.name) return user.name;
    return (
      peopleByUserId[authorId]?.name ||
      connections.find((c) => c.userId === authorId)?.name ||
      namesById[authorId] ||
      `Member #${authorId}`
    );
  };

  const filteredPosts = useMemo(() => {
    const postMap = new Map<number, PostDto>();
    for (const p of globalPostsQuery.data ?? []) {
      postMap.set(p.id, p);
    }
    for (const p of posts) {
      postMap.set(p.id, p);
    }

    let combined = Array.from(postMap.values());
    if (onlyMyPosts && user?.id) {
      combined = combined.filter((post) => post.userId === user.id);
    }

    const q = activeQuery.toLowerCase();
    if (q) {
      combined = combined.filter((post) => {
        const authorName = resolveAuthorName(post.userId).toLowerCase();
        return (
          post.content.toLowerCase().includes(q) ||
          authorName.includes(q) ||
          String(post.id).includes(q) ||
          String(post.userId).includes(q)
        );
      });
    }

    combined.sort((a, b) => {
      const diff = new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      return postSort === 'newest' ? diff : -diff;
    });

    return combined;
  }, [
    globalPostsQuery.data,
    posts,
    onlyMyPosts,
    postSort,
    activeQuery,
    peopleByUserId,
    connections,
    namesById,
    user?.id,
    user?.name,
  ]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchInput.trim();
    if (trimmed) {
      setSearchParams({ q: trimmed });
    } else {
      setSearchParams({});
    }
  };

  const handleClearSearch = () => {
    setSearchInput('');
    setSearchParams({});
  };

  const handleResetFilters = () => {
    setIncludeFirstDegree(true);
    setIncludeSecondDegree(true);
    setIncludeOtherKnown(true);
    setPostSort('newest');
    setOnlyMyPosts(false);
  };

  const handleConnect = (person: Person) => {
    sendConnectMutation.mutate(
      { userId: person.userId, name: person.name },
      {
        onSuccess: () => {
          setRequestedIds((prev) => [...prev, person.userId]);
        },
      }
    );
  };

  const handleMemberLookupSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const id = Number(memberLookupInput.trim());
    if (!Number.isInteger(id) || id <= 0) {
      toast.error('Please enter a valid positive member ID.');
      return;
    }
    setActiveMemberLookupId(id);
  };

  const handlePostLookupSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const id = Number(postLookupInput.trim());
    if (!Number.isInteger(id) || id <= 0) {
      toast.error('Please enter a valid positive post ID.');
      return;
    }
    setActivePostLookupId(id);
  };

  const totalCount = filteredPeople.length + filteredPosts.length;
  const visiblePeoplePreview =
    activeTab === 'all' ? filteredPeople.slice(0, 4) : filteredPeople;
  const visiblePostsPreview = activeTab === 'all' ? filteredPosts.slice(0, 3) : filteredPosts;

  const filterTabs: { id: ExploreTab; label: string }[] = [
    { id: 'all', label: 'All results' },
    { id: 'people', label: `People (${filteredPeople.length})` },
    { id: 'posts', label: `Posts (${filteredPosts.length})` },
    { id: 'member-id', label: 'Member by ID' },
    { id: 'post-id', label: 'Post by ID' },
  ];

  const myConnectionIdSet = useMemo(
    () => new Set((myConnectionsQuery.data ?? []).map((p) => p.userId)),
    [myConnectionsQuery.data]
  );

  return (
    <div className="space-y-5">
      {/* Page Title */}
      <div>
        <h1 className="text-[28px] font-bold leading-tight tracking-[-0.02em] text-[#17283F] sm:text-[32px]">
          Find your people. Explore what&apos;s next.
        </h1>
        <p className="mt-1 text-[14px] text-[#6B788B]">
          Search across the LinkSphere community.
        </p>
      </div>

      {/* Full-Width White Search Card */}
      <Card>
        <CardContent className="p-3 sm:p-4">
          <form onSubmit={handleSearchSubmit} className="flex flex-col gap-2.5 sm:flex-row">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B788B]" />
              <input
                type="search"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search people, posts, or enter a member / post ID..."
                className="h-11 w-full rounded-[11px] border border-[#E5EAF1] bg-[#F4F7FB] pl-11 pr-10 text-[14px] text-[#17283F] placeholder:text-[#6B788B] focus:border-[#1766DF] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1766DF]/15"
              />
              {searchInput && (
                <button
                  type="button"
                  onClick={handleClearSearch}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full text-[#6B788B] hover:bg-[#E5EAF1] hover:text-[#17283F]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <Button type="submit" className="h-11 px-7">
              Search
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Filter Pill Row + Result Summary */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {filterTabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  'rounded-[9px] px-4 py-2 text-[13px] font-semibold transition-colors',
                  active
                    ? 'bg-[#1766DF] text-white'
                    : 'bg-[#EBF2FF] text-[#1766DF] hover:bg-[#DCE8FC]'
                )}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {(activeTab === 'all' || activeTab === 'people' || activeTab === 'posts') && (
          <p className="text-[12.5px] font-medium text-[#6B788B]">
            {totalCount} {totalCount === 1 ? 'result' : 'results'}
            {activeQuery ? ` for "${activeQuery}"` : ''}
          </p>
        )}
      </div>

      {/* Numeric Query Smart Banner */}
      {isNumericQuery && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#DCE8FC] bg-[#EBF2FF]/70 px-4 py-3">
          <div className="flex items-center gap-2.5 text-[13px] font-medium text-[#17283F]">
            <Hash className="h-4 w-4 text-[#1766DF]" />
            <span>
              Looking for ID <strong className="text-[#1766DF]">#{numericCandidate}</strong>?
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              size="sm"
              variant="default"
              onClick={() => {
                setMemberLookupInput(String(numericCandidate));
                setActiveMemberLookupId(numericCandidate);
                setActiveTab('member-id');
              }}
            >
              <User className="h-3.5 w-3.5" />
              Inspect member #{numericCandidate}
            </Button>
            <Button
              type="button"
              size="sm"
              variant="soft"
              onClick={() => {
                setPostLookupInput(String(numericCandidate));
                setActivePostLookupId(numericCandidate);
                setActiveTab('post-id');
              }}
            >
              <FileText className="h-3.5 w-3.5" />
              Find post #{numericCandidate}
            </Button>
          </div>
        </div>
      )}

      {/* 3-Column Body Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[248px_minmax(0,1fr)_300px] lg:items-start">
        {/* Left Filter Column */}
        <aside>
          <Card>
            <CardContent className="p-5">
              <div className="flex items-center justify-between border-b border-[#E5EAF1] pb-3.5">
                <h2 className="text-[15px] font-bold text-[#17283F]">Refine your search</h2>
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="text-[12.5px] font-semibold text-[#1766DF] transition-colors hover:text-[#1254B8]"
                >
                  Reset
                </button>
              </div>

              <div className="mt-4 space-y-5">
                {/* Connections degree */}
                <div className="space-y-2.5">
                  <p className="text-[13px] font-bold text-[#17283F]">Connections</p>

                  <label className="flex cursor-pointer items-center gap-2.5 text-[13px] text-[#17283F]">
                    <input
                      type="checkbox"
                      checked={includeFirstDegree}
                      onChange={(e) => setIncludeFirstDegree(e.target.checked)}
                      className="h-4 w-4 rounded border-[#CBD5E1] text-[#1766DF] accent-[#1766DF]"
                    />
                    <span>1st-degree</span>
                  </label>

                  <label className="flex cursor-pointer items-center gap-2.5 text-[13px] text-[#17283F]">
                    <input
                      type="checkbox"
                      checked={includeSecondDegree}
                      onChange={(e) => setIncludeSecondDegree(e.target.checked)}
                      className="h-4 w-4 rounded border-[#CBD5E1] text-[#1766DF] accent-[#1766DF]"
                    />
                    <span>2nd-degree</span>
                  </label>

                  <label className="flex cursor-pointer items-center gap-2.5 text-[13px] text-[#17283F]">
                    <input
                      type="checkbox"
                      checked={includeOtherKnown}
                      onChange={(e) => setIncludeOtherKnown(e.target.checked)}
                      className="h-4 w-4 rounded border-[#CBD5E1] text-[#1766DF] accent-[#1766DF]"
                    />
                    <span>Community members</span>
                  </label>
                </div>

                {/* Post Filters */}
                <div className="space-y-2.5 border-t border-[#E5EAF1] pt-4">
                  <p className="text-[13px] font-bold text-[#17283F]">Posts</p>

                  <label className="flex cursor-pointer items-center gap-2.5 text-[13px] text-[#17283F]">
                    <input
                      type="checkbox"
                      checked={onlyMyPosts}
                      onChange={(e) => setOnlyMyPosts(e.target.checked)}
                      className="h-4 w-4 rounded border-[#CBD5E1] text-[#1766DF] accent-[#1766DF]"
                    />
                    <span>Only my posts</span>
                  </label>

                  <div className="pt-1">
                    <label
                      htmlFor="explore-sort"
                      className="block text-[12px] font-semibold text-[#6B788B]"
                    >
                      Sort order
                    </label>
                    <select
                      id="explore-sort"
                      value={postSort}
                      onChange={(e) => setPostSort(e.target.value as 'newest' | 'oldest')}
                      className="mt-1.5 h-9 w-full rounded-[9px] border border-[#E5EAF1] bg-[#F4F7FB] px-3 text-[13px] font-medium text-[#17283F] focus:border-[#1766DF] focus:bg-white focus:outline-none"
                    >
                      <option value="newest">Most recent first</option>
                      <option value="oldest">Oldest first</option>
                    </select>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </aside>

        {/* Center Results Column */}
        <section className="space-y-5">
          {activeTab === 'member-id' && (
            <Card>
              <CardContent className="p-5 sm:p-6">
                <h2 className="text-[18px] font-bold text-[#17283F]">Find member by ID</h2>
                <p className="mt-1 text-[13px] text-[#6B788B]">
                  View a member&apos;s connections and published posts directly.
                </p>

                <form onSubmit={handleMemberLookupSubmit} className="mt-4 flex gap-2.5">
                  <Input
                    type="number"
                    min={1}
                    placeholder="Enter member ID (e.g. 2)"
                    value={memberLookupInput}
                    onChange={(e) => setMemberLookupInput(e.target.value)}
                    className="h-10 bg-[#F4F7FB]"
                  />
                  <Button type="submit" className="h-10 px-5">
                    Look up
                  </Button>
                </form>

                {activeMemberLookupId && (
                  <div className="mt-6 space-y-5 border-t border-[#E5EAF1] pt-5">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <UserAvatar
                          name={
                            lookupMemberProfileQuery.data?.name ||
                            peopleByUserId[activeMemberLookupId]?.name
                          }
                          userId={activeMemberLookupId}
                          size="md"
                        />
                        <div>
                          <p className="text-[16px] font-bold text-[#17283F]">
                            {lookupMemberProfileQuery.data?.name ||
                              peopleByUserId[activeMemberLookupId]?.name ||
                              `Member #${activeMemberLookupId}`}
                          </p>
                          <p className="text-[12.5px] text-[#6B788B]">
                            Member ID #{activeMemberLookupId}
                          </p>
                        </div>
                      </div>
                      <Button asChild variant="soft" size="sm">
                        <Link to={`/profile/${activeMemberLookupId}`}>
                          Open full profile
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </Link>
                      </Button>
                    </div>

                    <div>
                      <h3 className="mb-3 text-[14px] font-bold text-[#17283F]">
                        Connections ({lookupUserConnectionsQuery.data?.length ?? 0})
                      </h3>
                      {lookupUserConnectionsQuery.isLoading ? (
                        <div className="h-24 animate-pulse rounded-xl bg-[#F4F7FB]" />
                      ) : (lookupUserConnectionsQuery.data ?? []).length === 0 ? (
                        <p className="text-[13px] text-[#6B788B]">
                          No listed connections found for this member.
                        </p>
                      ) : (
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                          {(lookupUserConnectionsQuery.data ?? []).map((p) => (
                            <PersonCard
                              key={p.userId}
                              person={p}
                              variant="compact"
                              isSelf={p.userId === user?.id}
                              isConnected={myConnectionIdSet.has(p.userId)}
                            />
                          ))}
                        </div>
                      )}
                    </div>

                    <div>
                      <h3 className="mb-3 text-[14px] font-bold text-[#17283F]">
                        Published posts ({lookupUserPostsQuery.data?.length ?? 0})
                      </h3>
                      <PostList
                        posts={lookupUserPostsQuery.data ?? []}
                        isLoading={lookupUserPostsQuery.isLoading}
                        error={lookupUserPostsQuery.error}
                        onRetry={lookupUserPostsQuery.refetch}
                        emptyTitle="No posts yet"
                        emptyDescription="This member hasn't published any updates yet."
                      />
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {activeTab === 'post-id' && (
            <Card>
              <CardContent className="p-5 sm:p-6">
                <h2 className="text-[18px] font-bold text-[#17283F]">Find post by ID</h2>
                <p className="mt-1 text-[13px] text-[#6B788B]">
                  Open a specific post directly by its numeric ID.
                </p>

                <form onSubmit={handlePostLookupSubmit} className="mt-4 flex gap-2.5">
                  <Input
                    type="number"
                    min={1}
                    placeholder="Enter post ID (e.g. 10)"
                    value={postLookupInput}
                    onChange={(e) => setPostLookupInput(e.target.value)}
                    className="h-10 bg-[#F4F7FB]"
                  />
                  <Button type="submit" className="h-10 px-5">
                    Find post
                  </Button>
                </form>

                {activePostLookupId && (
                  <div className="mt-6 border-t border-[#E5EAF1] pt-5">
                    {lookupPostQuery.isLoading ? (
                      <div className="h-44 animate-pulse rounded-2xl bg-[#F4F7FB]" />
                    ) : lookupPostQuery.isError ? (
                      <EmptyState
                        icon={FileText}
                        title={`Post #${activePostLookupId} not found`}
                        description={parseApiError(lookupPostQuery.error).message}
                      />
                    ) : lookupPostQuery.data ? (
                      <PostCard post={lookupPostQuery.data} />
                    ) : null}
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* People Section (All or People tab) */}
          {(activeTab === 'all' || activeTab === 'people') && (
            <Card>
              <CardContent className="p-5 sm:p-6">
                <div className="flex items-center justify-between gap-2 pb-3">
                  <h2 className="text-[18px] font-bold text-[#17283F]">People</h2>
                  <span className="text-[12.5px] text-[#6B788B]">
                    {filteredPeople.length} {filteredPeople.length === 1 ? 'result' : 'results'}
                  </span>
                </div>

                {suggestionsQuery.isLoading && globalMembersQuery.isLoading ? (
                  <div className="space-y-3 pt-2">
                    {[1, 2, 3].map((idx) => (
                      <div key={idx} className="h-20 animate-pulse rounded-xl bg-[#F4F7FB]" />
                    ))}
                  </div>
                ) : visiblePeoplePreview.length === 0 ? (
                  <EmptyState
                    icon={Users}
                    title="No matching people"
                    description={
                      activeQuery
                        ? `No LinkSphere members matched "${activeQuery}".`
                        : 'No community members found yet.'
                    }
                    action={
                      <Button asChild variant="soft" size="sm">
                        <Link to="/network">Go to My network</Link>
                      </Button>
                    }
                  />
                ) : (
                  <div className="divide-y divide-[#E5EAF1]">
                    {visiblePeoplePreview.map(({ person, degree, mutualCount }) => {
                      const alreadyConnected = degree === '1st';
                      const requested = requestedIds.includes(person.userId);
                      return (
                        <div
                          key={person.userId}
                          className="flex flex-col gap-3 py-4 first:pt-2 last:pb-1 sm:flex-row sm:items-center sm:justify-between"
                        >
                          <div className="flex items-start gap-3.5 min-w-0">
                            <Link to={`/profile/${person.userId}`} className="shrink-0">
                              <UserAvatar name={person.name} userId={person.userId} size="md" />
                            </Link>
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <Link
                                  to={`/profile/${person.userId}`}
                                  className="truncate text-[15px] font-bold text-[#17283F] transition-colors hover:text-[#1766DF]"
                                >
                                  {person.name}
                                </Link>
                                {degree === '1st' && <Badge variant="success">1st</Badge>}
                                {degree === '2nd' && <Badge variant="default">2nd</Badge>}
                              </div>
                              <p className="mt-0.5 text-[12.5px] text-[#6B788B]">
                                Member ID #{person.userId}
                              </p>
                              {mutualCount > 0 && (
                                <p className="mt-1 text-[12px] font-medium text-[#1766DF]">
                                  {mutualCount} mutual{' '}
                                  {mutualCount === 1 ? 'connection' : 'connections'}
                                </p>
                              )}
                            </div>
                          </div>

                          <div className="shrink-0 sm:pl-4">
                            {alreadyConnected ? (
                              <Button asChild variant="soft" size="sm" className="min-w-[120px]">
                                <Link to={`/profile/${person.userId}`}>View profile</Link>
                              </Button>
                            ) : (
                              <Button
                                type="button"
                                variant="soft"
                                size="sm"
                                className="min-w-[120px]"
                                disabled={requested || sendConnectMutation.isPending}
                                onClick={() => handleConnect(person)}
                              >
                                {sendConnectMutation.isPending ? (
                                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                ) : requested ? (
                                  <>
                                    <Check className="h-3.5 w-3.5" />
                                    Requested
                                  </>
                                ) : (
                                  <>
                                    <Plus className="h-3.5 w-3.5" />
                                    Connect
                                  </>
                                )}
                              </Button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {activeTab === 'all' && filteredPeople.length > visiblePeoplePreview.length && (
                  <div className="mt-4 border-t border-[#E5EAF1] pt-3.5 text-center">
                    <button
                      type="button"
                      onClick={() => setActiveTab('people')}
                      className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#1766DF] transition-colors hover:text-[#1254B8]"
                    >
                      See all people results
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Posts Section (All or Posts tab) */}
          {activeTab === 'all' && (
            <Card>
              <CardContent className="p-5 sm:p-6">
                <div className="flex items-center justify-between gap-2 pb-3">
                  <h2 className="text-[18px] font-bold text-[#17283F]">Posts</h2>
                  <span className="text-[12.5px] text-[#6B788B]">
                    {filteredPosts.length} {filteredPosts.length === 1 ? 'result' : 'results'}
                  </span>
                </div>

                {feedLoading && globalPostsQuery.isLoading ? (
                  <div className="space-y-3">
                    {[1, 2].map((idx) => (
                      <div key={idx} className="h-24 animate-pulse rounded-xl bg-[#F4F7FB]" />
                    ))}
                  </div>
                ) : visiblePostsPreview.length === 0 ? (
                  <EmptyState
                    icon={Compass}
                    title="No matching posts"
                    description={
                      activeQuery
                        ? `No feed posts matched "${activeQuery}".`
                        : 'No posts available in your feed right now.'
                    }
                  />
                ) : (
                  <div className="divide-y divide-[#E5EAF1]">
                    {visiblePostsPreview.map((post) => {
                      const authorName = resolveAuthorName(post.userId);
                      const firstLine = post.content.split('\n')[0];
                      const isLiked = likedPostIds.includes(post.id);
                      return (
                        <Link
                          key={post.id}
                          to={`/posts/${post.id}`}
                          className="flex items-start gap-4 py-4 transition-colors first:pt-2 last:pb-1 hover:bg-[#F4F7FB]/50"
                        >
                          {post.imageUrl ? (
                            <img
                              src={post.imageUrl}
                              alt={`Post ${post.id}`}
                              className="h-[74px] w-[108px] shrink-0 rounded-xl border border-[#E5EAF1] object-cover"
                            />
                          ) : (
                            <div className="flex h-[74px] w-[108px] shrink-0 items-center justify-center rounded-xl bg-[#EBF2FF] text-[#1766DF]">
                              <FileText className="h-6 w-6" />
                            </div>
                          )}

                          <div className="min-w-0 flex-1">
                            <p className="line-clamp-1 text-[15px] font-bold text-[#17283F]">
                              {firstLine}
                            </p>
                            <p className="mt-0.5 text-[12px] text-[#6B788B]">
                              {authorName} &middot; {formatRelativeTime(post.createdAt)}
                            </p>
                            <p className="mt-1.5 line-clamp-2 text-[13px] leading-snug text-[#6B788B]">
                              {post.content}
                            </p>
                            {isLiked && (
                              <p className="mt-1.5 text-[11.5px] font-semibold text-[#1766DF]">
                                Liked by you
                              </p>
                            )}
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                )}

                {filteredPosts.length > 0 && (
                  <div className="mt-4 border-t border-[#E5EAF1] pt-3.5 text-center">
                    <button
                      type="button"
                      onClick={() => setActiveTab('posts')}
                      className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#1766DF] transition-colors hover:text-[#1254B8]"
                    >
                      {filteredPosts.length > visiblePostsPreview.length
                        ? 'See all post results'
                        : 'Open full post view'}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {activeTab === 'posts' && (
            <PostList
              posts={filteredPosts}
              isLoading={feedLoading}
              error={feedError}
              onRetry={refetchAll}
              emptyTitle="No matching posts"
              emptyDescription={
                activeQuery
                  ? `No feed posts matched "${activeQuery}".`
                  : 'Publish a post on Home to see posts here.'
              }
            />
          )}
        </section>

        {/* Right Rail */}
        <aside className="space-y-4">
          {/* Quick Lookup Card */}
          <Card>
            <CardContent className="p-5">
              <h2 className="text-[16px] font-bold text-[#17283F]">Quick lookup</h2>
              <p className="mt-0.5 text-[12.5px] text-[#6B788B]">
                Jump directly to a member or post
              </p>

              <div className="mt-4 space-y-3.5">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const id = Number(quickMemberInput.trim());
                    if (!Number.isInteger(id) || id <= 0) {
                      toast.error('Please enter a valid positive member ID.');
                      return;
                    }
                    navigate(`/profile/${id}`);
                  }}
                  className="space-y-1.5"
                >
                  <label
                    htmlFor="explore-quick-member"
                    className="block text-[12px] font-semibold text-[#17283F]"
                  >
                    Member profile
                  </label>
                  <div className="flex gap-2">
                    <Input
                      id="explore-quick-member"
                      type="number"
                      min={1}
                      placeholder="Member ID"
                      value={quickMemberInput}
                      onChange={(e) => setQuickMemberInput(e.target.value)}
                      className="h-9 bg-[#F4F7FB] text-[13px]"
                    />
                    <Button type="submit" variant="soft" size="sm" className="h-9 px-3">
                      <ArrowUpRight className="h-4 w-4" />
                    </Button>
                  </div>
                </form>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const id = Number(quickPostInput.trim());
                    if (!Number.isInteger(id) || id <= 0) {
                      toast.error('Please enter a valid positive post ID.');
                      return;
                    }
                    navigate(`/posts/${id}`);
                  }}
                  className="space-y-1.5"
                >
                  <label
                    htmlFor="explore-quick-post"
                    className="block text-[12px] font-semibold text-[#17283F]"
                  >
                    Post
                  </label>
                  <div className="flex gap-2">
                    <Input
                      id="explore-quick-post"
                      type="number"
                      min={1}
                      placeholder="Post ID"
                      value={quickPostInput}
                      onChange={(e) => setQuickPostInput(e.target.value)}
                      className="h-9 bg-[#F4F7FB] text-[13px]"
                    />
                    <Button type="submit" variant="soft" size="sm" className="h-9 px-3">
                      <ArrowUpRight className="h-4 w-4" />
                    </Button>
                  </div>
                </form>
              </div>
            </CardContent>
          </Card>

          {/* Navy Promo Card */}
          <div className="rounded-2xl bg-[#102B50] p-6 text-white">
            <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#B7D2FF]">
              Make your next move
            </p>
            <h3 className="mt-2 text-[22px] font-bold leading-snug text-white">
              Your network.
              <br />A world of possibilities.
            </h3>
            <p className="mt-2 text-[12.5px] leading-relaxed text-[#CDDCF0]">
              Connect directly with peers and discover conversations happening across your circle.
            </p>
            <Button
              asChild
              variant="outline-neutral"
              size="sm"
              className="mt-4 w-full border-transparent bg-white text-[#17283F] hover:bg-[#EBF2FF] hover:text-[#1766DF]"
            >
              <Link to="/network">
                Grow your network
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          </div>

          <footer className="px-2 pt-1 text-[11.5px] text-[#6B788B]">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <Link to="/home" className="hover:text-[#17283F]">
                Home
              </Link>
              <Link to="/network" className="hover:text-[#17283F]">
                My network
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
