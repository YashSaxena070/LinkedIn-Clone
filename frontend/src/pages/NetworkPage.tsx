import { useMemo, useState, type FormEvent } from 'react';
import { Network, Search, Users } from 'lucide-react';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorBanner } from '@/components/common/ErrorBanner';
import { PersonCardSkeleton } from '@/components/common/LoadingSkeletons';
import { ConnectionActionsCard } from '@/components/network/ConnectionActionsCard';
import { PersonCard } from '@/components/network/PersonCard';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/hooks/useAuth';
import {
  useFirstDegreeConnections,
  useSecondDegreeSuggestions,
} from '@/hooks/useConnections';
import { parseApiError } from '@/lib/error';
import type { Person } from '@/types/connection.types';

export function NetworkPage() {
  const { user } = useAuth();
  const [filterText, setFilterText] = useState('');
  const [inspectUserIdInput, setInspectUserIdInput] = useState('');
  const [inspectedUser, setInspectedUser] = useState<{ userId: number; label: string } | null>(
    null
  );

  const myConnectionsQuery = useFirstDegreeConnections(user?.id);
  const connections = myConnectionsQuery.data ?? [];
  const connectedUserIds = useMemo(
    () => new Set(connections.map((p) => p.userId)),
    [connections]
  );

  const { suggestions, isLoading: suggestionsLoading } = useSecondDegreeSuggestions(
    user?.id,
    connections
  );

  const inspectedNetworkQuery = useFirstDegreeConnections(inspectedUser?.userId);

  const filteredConnections = useMemo(() => {
    const q = filterText.trim().toLowerCase();
    if (!q) return connections;
    return connections.filter(
      (p) =>
        p.name.toLowerCase().includes(q) || String(p.userId).includes(q)
    );
  }, [connections, filterText]);

  const handleInspectSubmit = (e: FormEvent) => {
    e.preventDefault();
    const id = Number(inspectUserIdInput);
    if (!Number.isInteger(id) || id <= 0) return;
    setInspectedUser({ userId: id, label: `User #${id}` });
  };

  const handleExplorePerson = (person: Person) => {
    setInspectedUser({ userId: person.userId, label: person.name });
    setInspectUserIdInput(String(person.userId));
  };

  return (
    <div className="space-y-5">
      {/* Page Header */}
      <Card>
        <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-xl font-bold text-[#191919]">My Network</h1>
            <p className="mt-1 text-sm text-[#5E5E5E]">
              Manage your Neo4j connection graph, respond to requests by User ID, and discover 2nd-degree connections.
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <div className="rounded-xl bg-[#EEF3F8] px-4 py-2 text-center">
              <p className="text-lg font-bold text-[#0A66C2] tabular-nums">
                {connections.length}
              </p>
              <p className="text-[11px] font-medium text-[#5E5E5E]">1st-Degree</p>
            </div>
            <div className="rounded-xl bg-[#EEF3F8] px-4 py-2 text-center">
              <p className="text-lg font-bold text-[#191919] tabular-nums">
                {suggestions.length}
              </p>
              <p className="text-[11px] font-medium text-[#5E5E5E]">2nd-Degree</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 items-start">
        {/* Left: Request/Accept/Reject Manager */}
        <div className="lg:col-span-5 space-y-4">
          <ConnectionActionsCard />

          {/* Graph Inspector Card */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2">
                <Network className="h-4 w-4 text-[#0A66C2]" />
                Inspect User&apos;s Network Graph
              </CardTitle>
              <CardDescription>
                Query <code className="rounded bg-[#EEF3F8] px-1 py-0.5">GET /connections/core/{'{userId}'}/first-degree</code> for any User ID.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <form onSubmit={handleInspectSubmit} className="flex gap-2">
                <Input
                  type="number"
                  min={1}
                  value={inspectUserIdInput}
                  onChange={(e) => setInspectUserIdInput(e.target.value)}
                  placeholder="Enter User ID..."
                />
                <Button type="submit" disabled={!inspectUserIdInput} className="shrink-0">
                  Inspect
                </Button>
              </form>

              {inspectedUser && (
                <div className="space-y-2.5 pt-2 border-t border-black/[0.06]">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-semibold text-[#191919]">
                      Connections of {inspectedUser.label} (#{inspectedUser.userId})
                    </p>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="h-6 px-2 text-xs"
                      onClick={() => setInspectedUser(null)}
                    >
                      Clear
                    </Button>
                  </div>

                  {inspectedNetworkQuery.isLoading ? (
                    <PersonCardSkeleton />
                  ) : inspectedNetworkQuery.isError ? (
                    <ErrorBanner
                      message={parseApiError(inspectedNetworkQuery.error).message}
                      onRetry={() => void inspectedNetworkQuery.refetch()}
                    />
                  ) : (inspectedNetworkQuery.data?.length ?? 0) === 0 ? (
                    <p className="rounded-lg bg-[#F8FAFC] p-3 text-xs text-[#5E5E5E]">
                      This user has no 1st-degree connections in Neo4j yet.
                    </p>
                  ) : (
                    <div className="grid grid-cols-1 gap-2.5">
                      {inspectedNetworkQuery.data?.map((person) => (
                        <PersonCard
                          key={person.userId}
                          person={person}
                          isSelf={person.userId === user?.id}
                          isConnected={connectedUserIds.has(person.userId)}
                        />
                      ))}
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right: 1st-Degree List + 2nd-Degree Suggestions */}
        <div className="lg:col-span-7 space-y-5">
          {/* 1st-Degree Connections */}
          <Card>
            <CardHeader className="pb-3">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    Your 1st-Degree Connections
                    <Badge variant="default">{connections.length}</Badge>
                  </CardTitle>
                  <CardDescription className="mt-0.5">
                    Users directly connected to you in Neo4j.
                  </CardDescription>
                </div>

                {connections.length > 0 && (
                  <div className="relative w-full sm:w-56">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#5E5E5E]" />
                    <Input
                      type="search"
                      value={filterText}
                      onChange={(e) => setFilterText(e.target.value)}
                      placeholder="Filter connections..."
                      className="h-8 pl-8 text-xs"
                    />
                  </div>
                )}
              </div>
            </CardHeader>

            <CardContent>
              {myConnectionsQuery.isLoading ? (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <PersonCardSkeleton />
                  <PersonCardSkeleton />
                </div>
              ) : myConnectionsQuery.isError ? (
                <ErrorBanner
                  message={parseApiError(myConnectionsQuery.error).message}
                  onRetry={() => void myConnectionsQuery.refetch()}
                />
              ) : filteredConnections.length === 0 ? (
                <EmptyState
                  icon={Users}
                  title={
                    connections.length === 0
                      ? 'No connections yet'
                      : 'No matching connections'
                  }
                  description={
                    connections.length === 0
                      ? 'Send a connection request using a User ID on the left, or accept an incoming request.'
                      : `No connection matched "${filterText}".`
                  }
                />
              ) : (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {filteredConnections.map((person) => (
                    <PersonCard
                      key={person.userId}
                      person={person}
                      isConnected
                      onExploreNetwork={handleExplorePerson}
                    />
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* 2nd-Degree Discovery */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2">
                People You May Know (2nd-Degree)
                <Badge variant="secondary">{suggestions.length}</Badge>
              </CardTitle>
              <CardDescription>
                Discovered automatically from your 1st-degree connections&apos; networks.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {suggestionsLoading ? (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <PersonCardSkeleton />
                  <PersonCardSkeleton />
                </div>
              ) : suggestions.length === 0 ? (
                <EmptyState
                  icon={Network}
                  title="No 2nd-degree suggestions yet"
                  description="Once your connections connect with other members, they will automatically appear here for you to connect."
                />
              ) : (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {suggestions.map(({ person, mutualConnections }) => (
                    <PersonCard
                      key={person.userId}
                      person={person}
                      mutualLabels={mutualConnections.map((m) => m.name)}
                      onExploreNetwork={handleExplorePerson}
                    />
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

