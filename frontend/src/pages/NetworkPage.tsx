import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Compass,
  LayoutGrid,
  Network,
  RefreshCw,
  Search,
  Sparkles,
  UserPlus,
  Users,
} from 'lucide-react';
import { toast } from 'sonner';
import { EmptyState } from '@/components/common/EmptyState';
import { ConnectionActionsCard } from '@/components/network/ConnectionActionsCard';
import { PersonCard } from '@/components/network/PersonCard';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/hooks/useAuth';
import {
  useFirstDegreeConnections,
  useSecondDegreeSuggestions,
} from '@/hooks/useConnections';
import { useSearchMembers } from '@/hooks/useUsers';
import { parseApiError } from '@/lib/error';
import { cn } from '@/lib/utils';
import { useAppSelector } from '@/store/hooks';

type NetworkSection = 'all' | 'connections' | 'suggestions' | 'invitations' | 'inspector';

export function NetworkPage() {
  const { user } = useAuth();
  const actionHistory = useAppSelector((state) => state.networkCache.actionHistory);
  const peopleByUserId = useAppSelector((state) => state.networkCache.peopleByUserId);

  const [activeSection, setActiveSection] = useState<NetworkSection>('all');
  const [connectionFilter, setConnectionFilter] = useState('');
  const [dismissedIds, setDismissedIds] = useState<number[]>([]);
  const [showAllSuggestions, setShowAllSuggestions] = useState(false);
  const [inspectorInput, setInspectorInput] = useState('');
  const [inspectedUserId, setInspectedUserId] = useState<number | undefined>(undefined);

  const myConnectionsQuery = useFirstDegreeConnections(user?.id);
  const connections = useMemo(
    () => myConnectionsQuery.data ?? [],
    [myConnectionsQuery.data]
  );

  const suggestionsQuery = useSecondDegreeSuggestions(user?.id, connections);
  const directoryQuery = useSearchMembers('', Boolean(user?.id));
  const inspectedConnectionsQuery = useFirstDegreeConnections(inspectedUserId);

  const connectedIdSet = useMemo(
    () => new Set(connections.map((person) => person.userId)),
    [connections]
  );

  const visibleSuggestions = useMemo(() => {
    const dismissedSet = new Set(dismissedIds);
    const seen = new Set<number>(connectedIdSet);
    if (user?.id) seen.add(user.id);

    const list = suggestionsQuery.suggestions.filter((item) => {
      if (dismissedSet.has(item.person.userId) || seen.has(item.person.userId)) return false;
      seen.add(item.person.userId);
      return true;
    });

    for (const member of directoryQuery.data ?? []) {
      if (!dismissedSet.has(member.userId) && !seen.has(member.userId)) {
        seen.add(member.userId);
        list.push({ person: member, mutualConnections: [] });
      }
    }

    return list;
  }, [suggestionsQuery.suggestions, directoryQuery.data, dismissedIds, connectedIdSet, user?.id]);

  const displayedSuggestions = showAllSuggestions
    ? visibleSuggestions
    : visibleSuggestions.slice(0, 6);

  const filteredConnections = useMemo(() => {
    const q = connectionFilter.trim().toLowerCase();
    if (!q) return connections;
    return connections.filter(
      (person) =>
        person.name.toLowerCase().includes(q) || String(person.userId).includes(q)
    );
  }, [connections, connectionFilter]);

  const inspectedLabel = inspectedUserId
    ? peopleByUserId[inspectedUserId]?.name ||
    connections.find((c) => c.userId === inspectedUserId)?.name ||
    `Member #${inspectedUserId}`
    : undefined;

  const handleInspectSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const id = Number(inspectorInput.trim());
    if (!Number.isInteger(id) || id <= 0) {
      toast.error('Please enter a valid positive member ID.');
      return;
    }
    setInspectedUserId(id);
    setActiveSection((prev) => (prev === 'all' ? 'all' : 'inspector'));
  };

  const handleInspectMember = (targetId: number) => {
    setInspectorInput(String(targetId));
    setInspectedUserId(targetId);
    setActiveSection('inspector');
  };

  const sidebarItems: {
    id: NetworkSection;
    label: string;
    icon: typeof Users;
    count?: number;
  }[] = [
      { id: 'all', label: 'Overview', icon: LayoutGrid },
      { id: 'connections', label: 'Connections', icon: Users, count: connections.length },
      {
        id: 'suggestions',
        label: 'People you may know',
        icon: Sparkles,
        count: visibleSuggestions.length,
      },
      {
        id: 'invitations',
        label: 'Invitations & requests',
        icon: UserPlus,
        count: actionHistory.length,
      },
      {
        id: 'inspector',
        label: 'Explore a circle',
        icon: Network,
        count: inspectedUserId ? inspectedConnectionsQuery.data?.length ?? 0 : undefined,
      },
    ];

  return (
    <div className="space-y-6">
      {/* Page Header Row */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-[28px] font-bold leading-tight tracking-[-0.02em] text-[#17283F] sm:text-[32px]">
            My network
          </h1>
          <p className="mt-1 text-[14px] text-[#6B788B]">
            Great things happen when the right people connect.
          </p>
        </div>

        <div className="inline-flex items-baseline gap-2.5 self-start rounded-2xl border border-[#E5EAF1] bg-white px-5 py-3 shadow-xs sm:self-auto">
          <span className="text-[26px] font-bold leading-none tracking-[-0.02em] text-[#1766DF]">
            {connections.length}
          </span>
          <span className="text-[13px] font-medium text-[#6B788B]">
            {connections.length === 1 ? 'connection' : 'connections'}
          </span>
        </div>
      </div>

      {/* Main 2-Column Workspace */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[268px_minmax(0,1fr)] lg:items-start">
        {/* Left Sidebar */}
        <aside className="space-y-4">
          <Card>
            <CardContent className="p-4">
              <h2 className="px-2 pb-2.5 pt-1 text-[15px] font-bold text-[#17283F]">
                Manage my network
              </h2>

              <nav className="space-y-1">
                {sidebarItems.map((item) => {
                  const Icon = item.icon;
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
                      <span className="flex items-center gap-2.5 truncate">
                        <Icon
                          className={cn(
                            'h-4 w-4 shrink-0',
                            active ? 'text-[#1766DF]' : 'text-[#6B788B]'
                          )}
                        />
                        <span className="truncate">{item.label}</span>
                      </span>
                      {item.count !== undefined && (
                        <span
                          className={cn(
                            'ml-2 text-[12px] font-semibold',
                            active ? 'text-[#1766DF]' : 'text-[#6B788B]'
                          )}
                        >
                          {item.count}
                        </span>
                      )}
                    </button>
                  );
                })}
              </nav>
            </CardContent>
          </Card>

          {/* Navy Promo Card */}
          <div className="rounded-2xl bg-[#102B50] p-6 text-white">
            <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#B7D2FF]">
              Grow with intention
            </p>
            <h3 className="mt-2 text-[20px] font-bold leading-snug text-white">
              One connection.
              <br />
              Endless possibilities.
            </h3>
            <p className="mt-2 text-[12.5px] leading-relaxed text-[#CDDCF0]">
              People who share your interests can open doors you never expected.
            </p>
            <Button
              asChild
              variant="outline-neutral"
              size="sm"
              className="mt-4 w-full border-transparent bg-white text-[#17283F] hover:bg-[#EBF2FF] hover:text-[#1766DF]"
            >
              <Link to="/explore">
                Explore members
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          </div>

          <footer className="px-2 pt-1 text-[11.5px] text-[#6B788B]">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <Link to="/home" className="hover:text-[#17283F]">
                Home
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

        {/* Right Main Content */}
        <div className="space-y-6">
          {/* Invitations & Requests */}
          {(activeSection === 'all' || activeSection === 'invitations') && (
            <ConnectionActionsCard />
          )}

          {/* People You May Know (Pastel Tile Grid) */}
          {(activeSection === 'all' || activeSection === 'suggestions') && (
            <section className="space-y-3.5">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h2 className="text-[19px] font-bold tracking-[-0.01em] text-[#17283F]">
                    People you may know
                  </h2>
                  <p className="mt-0.5 text-[13px] text-[#6B788B]">
                    Curated from connections in your circle
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  {dismissedIds.length > 0 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setDismissedIds([])}
                      className="text-[12px] text-[#6B788B] hover:text-[#17283F]"
                    >
                      Show hidden ({dismissedIds.length})
                    </Button>
                  )}
                  {visibleSuggestions.length > 6 && (
                    <button
                      type="button"
                      onClick={() => setShowAllSuggestions((prev) => !prev)}
                      className="inline-flex items-center gap-1 text-[13px] font-semibold text-[#1766DF] transition-colors hover:text-[#1254B8]"
                    >
                      {showAllSuggestions ? 'Show fewer' : 'See all'}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {suggestionsQuery.isLoading && directoryQuery.isLoading ? (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  {[1, 2, 3].map((idx) => (
                    <div
                      key={idx}
                      className="h-[224px] animate-pulse rounded-2xl border border-[#E5EAF1] bg-white"
                    />
                  ))}
                </div>
              ) : displayedSuggestions.length === 0 ? (
                <EmptyState
                  icon={Sparkles}
                  title="No recommendations right now"
                  description="As you connect with peers, LinkSphere surfaces mutual connections from your extended circle here."
                  action={
                    <Button asChild variant="soft" size="sm">
                      <Link to="/explore">
                        <Compass className="h-4 w-4" />
                        Search community
                      </Link>
                    </Button>
                  }
                />
              ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  {displayedSuggestions.map((item) => (
                    <PersonCard
                      key={item.person.userId}
                      person={item.person}
                      variant="tile"
                      mutualLabels={item.mutualConnections.map((m) => m.name)}
                      onDismiss={(id) => setDismissedIds((prev) => [...prev, id])}
                      onExploreNetwork={(p) => handleInspectMember(p.userId)}
                    />
                  ))}
                </div>
              )}
            </section>
          )}

          {/* Your 1st-Degree Connections */}
          {(activeSection === 'all' || activeSection === 'connections') && (
            <Card>
              <CardContent className="p-5 sm:p-6">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h2 className="text-[18px] font-bold text-[#17283F]">
                      Your connections ({connections.length})
                    </h2>
                    <p className="mt-0.5 text-[13px] text-[#6B788B]">
                      People directly connected with you on LinkSphere
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="relative w-full sm:w-56">
                      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B788B]" />
                      <Input
                        value={connectionFilter}
                        onChange={(e) => setConnectionFilter(e.target.value)}
                        placeholder="Filter by name or ID..."
                        className="h-9 bg-[#F4F7FB] pl-9 text-[13px]"
                      />
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => myConnectionsQuery.refetch()}
                      disabled={myConnectionsQuery.isFetching}
                      aria-label="Refresh connections"
                      className="h-9 w-9 shrink-0 rounded-lg text-[#6B788B] hover:text-[#17283F]"
                    >
                      <RefreshCw
                        className={cn('h-4 w-4', myConnectionsQuery.isFetching && 'animate-spin')}
                      />
                    </Button>
                  </div>
                </div>

                <div className="mt-5">
                  {myConnectionsQuery.isLoading ? (
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
                      {[1, 2, 3].map((idx) => (
                        <div
                          key={idx}
                          className="h-[96px] animate-pulse rounded-2xl border border-[#E5EAF1] bg-[#F4F7FB]"
                        />
                      ))}
                    </div>
                  ) : myConnectionsQuery.error ? (
                    <EmptyState
                      icon={AlertCircle}
                      title="Could not load your connections"
                      description={parseApiError(myConnectionsQuery.error).message}
                      action={
                        <Button
                          type="button"
                          variant="soft"
                          size="sm"
                          onClick={() => myConnectionsQuery.refetch()}
                        >
                          Retry
                        </Button>
                      }
                    />
                  ) : filteredConnections.length === 0 ? (
                    <EmptyState
                      icon={Users}
                      title={
                        connectionFilter
                          ? 'No matching connections'
                          : 'Your network starts with one hello'
                      }
                      description={
                        connectionFilter
                          ? `No connections matched "${connectionFilter}".`
                          : 'Send your first connection request above using a Member ID to build your circle.'
                      }
                      action={
                        connectionFilter ? (
                          <Button
                            type="button"
                            variant="soft"
                            size="sm"
                            onClick={() => setConnectionFilter('')}
                          >
                            Clear filter
                          </Button>
                        ) : undefined
                      }
                    />
                  ) : (
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
                      {filteredConnections.map((person) => (
                        <PersonCard
                          key={person.userId}
                          person={person}
                          variant="compact"
                          isConnected={true}
                          isSelf={person.userId === user?.id}
                          onExploreNetwork={(p) => handleInspectMember(p.userId)}
                        />
                      ))}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Explore a Member's Circle */}
          {(activeSection === 'all' || activeSection === 'inspector') && (
            <Card>
              <CardContent className="p-5 sm:p-6">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <h2 className="text-[18px] font-bold text-[#17283F]">
                      Explore a member&apos;s connections
                    </h2>
                    <p className="mt-0.5 text-[13px] text-[#6B788B]">
                      View who a peer is connected with to discover new collaborators.
                    </p>
                  </div>

                  <form onSubmit={handleInspectSubmit} className="flex gap-2">
                    <Input
                      type="number"
                      min={1}
                      placeholder="Member ID (e.g. 2)"
                      value={inspectorInput}
                      onChange={(e) => setInspectorInput(e.target.value)}
                      className="h-9 w-44 bg-[#F4F7FB] text-[13px]"
                    />
                    <Button type="submit" variant="soft" size="sm" className="h-9 px-4">
                      Inspect
                    </Button>
                  </form>
                </div>

                {inspectedUserId ? (
                  <div className="mt-5 border-t border-[#E5EAF1] pt-4">
                    <div className="mb-3 flex items-center justify-between gap-2">
                      <p className="text-[13.5px] font-semibold text-[#17283F]">
                        Connections of{' '}
                        <Link
                          to={`/profile/${inspectedUserId}`}
                          className="text-[#1766DF] hover:underline"
                        >
                          {inspectedLabel}
                        </Link>
                      </p>
                      <span className="text-[12px] text-[#6B788B]">
                        {inspectedConnectionsQuery.data?.length ?? 0} found
                      </span>
                    </div>

                    {inspectedConnectionsQuery.isLoading ? (
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        {[1, 2].map((idx) => (
                          <div
                            key={idx}
                            className="h-[92px] animate-pulse rounded-2xl border border-[#E5EAF1] bg-[#F4F7FB]"
                          />
                        ))}
                      </div>
                    ) : inspectedConnectionsQuery.error ? (
                      <EmptyState
                        icon={AlertCircle}
                        title="Could not inspect connections"
                        description={parseApiError(inspectedConnectionsQuery.error).message}
                      />
                    ) : (inspectedConnectionsQuery.data ?? []).length === 0 ? (
                      <EmptyState
                        icon={Network}
                        title="No connections found"
                        description={`${inspectedLabel} has no listed connections yet.`}
                      />
                    ) : (
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
                        {(inspectedConnectionsQuery.data ?? []).map((person) => (
                          <PersonCard
                            key={person.userId}
                            person={person}
                            variant="compact"
                            isSelf={person.userId === user?.id}
                            isConnected={connectedIdSet.has(person.userId)}
                            onExploreNetwork={(p) => handleInspectMember(p.userId)}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                ) : (
                  <p className="mt-4 text-[12.5px] text-[#6B788B]">
                    Enter a Member ID above or click the network icon on any connection card to
                    explore their circle.
                  </p>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
