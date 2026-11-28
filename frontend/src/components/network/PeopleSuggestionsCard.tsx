import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, Loader2, UserPlus, Users } from 'lucide-react';
import { UserAvatar } from '@/components/common/UserAvatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import {
  useSecondDegreeSuggestions,
  useSendConnectionRequest,
} from '@/hooks/useConnections';
import type { Person } from '@/types/connection.types';

interface PeopleSuggestionsCardProps {
  myUserId: number | undefined;
  firstDegreeConnections: Person[];
}

export function PeopleSuggestionsCard({
  myUserId,
  firstDegreeConnections,
}: PeopleSuggestionsCardProps) {
  const { suggestions, isLoading } = useSecondDegreeSuggestions(
    myUserId,
    firstDegreeConnections
  );
  const sendRequestMutation = useSendConnectionRequest();
  const [quickUserId, setQuickUserId] = useState('');
  const [requestedIds, setRequestedIds] = useState<number[]>([]);

  const handleQuickConnect = (e: FormEvent) => {
    e.preventDefault();
    const parsed = Number(quickUserId);
    if (!Number.isInteger(parsed) || parsed <= 0 || parsed === myUserId) return;
    sendRequestMutation.mutate(
      { userId: parsed },
      {
        onSuccess: () => {
          setRequestedIds((prev) => [...prev, parsed]);
          setQuickUserId('');
        },
      }
    );
  };

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between gap-2">
          <CardTitle className="text-sm font-semibold">People you may know</CardTitle>
          <Users className="h-4 w-4 text-[#5E5E5E]" />
        </div>
        <p className="text-xs text-[#5E5E5E]">
          2nd-degree connections from your network graph
        </p>
      </CardHeader>

      <CardContent className="space-y-3">
        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex items-center gap-2.5">
                <Skeleton className="h-10 w-10 rounded-full" />
                <div className="flex-1 space-y-1.5">
                  <Skeleton className="h-3.5 w-28" />
                  <Skeleton className="h-3 w-20" />
                </div>
              </div>
            ))}
          </div>
        ) : suggestions.length > 0 ? (
          <div className="space-y-3">
            {suggestions.slice(0, 4).map(({ person, mutualConnections }) => {
              const isSent = requestedIds.includes(person.userId);
              return (
                <div key={person.userId} className="flex items-start gap-2.5">
                  <Link to={`/profile/${person.userId}`} className="shrink-0">
                    <UserAvatar name={person.name} userId={person.userId} size="sm" />
                  </Link>
                  <div className="min-w-0 flex-1">
                    <Link
                      to={`/profile/${person.userId}`}
                      className="block truncate text-sm font-semibold text-[#191919] hover:text-[#0A66C2] hover:underline"
                    >
                      {person.name}
                    </Link>
                    <p className="truncate text-xs text-[#5E5E5E]">
                      {mutualConnections.length} mutual &middot; via {mutualConnections[0].name}
                    </p>
                    <Button
                      type="button"
                      variant="outline"
                      size="pill-sm"
                      className="mt-2 h-7 px-3 text-xs"
                      disabled={sendRequestMutation.isPending || isSent}
                      onClick={() =>
                        sendRequestMutation.mutate(
                          { userId: person.userId, name: person.name },
                          {
                            onSuccess: () =>
                              setRequestedIds((prev) => [...prev, person.userId]),
                          }
                        )
                      }
                    >
                      {isSent ? (
                        <>
                          <Check className="h-3 w-3" />
                          Pending
                        </>
                      ) : (
                        <>
                          <UserPlus className="h-3 w-3" />
                          Connect
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="rounded-lg bg-[#F8FAFC] p-3 text-xs text-[#5E5E5E] leading-relaxed">
            No 2nd-degree suggestions discovered yet. Connect with a user by ID below to expand your graph.
          </div>
        )}

        <form onSubmit={handleQuickConnect} className="pt-2 border-t border-black/[0.06]">
          <p className="mb-1.5 text-xs font-medium text-[#191919]">Quick connect by User ID</p>
          <div className="flex gap-1.5">
            <Input
              type="number"
              min={1}
              value={quickUserId}
              onChange={(e) => setQuickUserId(e.target.value)}
              placeholder="User ID"
              className="h-8 text-xs"
            />
            <Button
              type="submit"
              size="sm"
              disabled={!quickUserId || sendRequestMutation.isPending}
              className="h-8 px-3 shrink-0"
            >
              {sendRequestMutation.isPending ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                'Send'
              )}
            </Button>
          </div>
        </form>

        <Link
          to="/network"
          className="inline-flex w-full items-center justify-center gap-1 rounded-lg py-1.5 text-xs font-semibold text-[#0A66C2] hover:bg-[#EBF4FF] transition-colors"
        >
          Manage My Network
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </CardContent>
    </Card>
  );
}

