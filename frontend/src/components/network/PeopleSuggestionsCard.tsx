import { useMemo, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, Loader2, Plus } from 'lucide-react';
import { UserAvatar } from '@/components/common/UserAvatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import {
  useSecondDegreeSuggestions,
  useSendConnectionRequest,
} from '@/hooks/useConnections';
import { useSearchMembers } from '@/hooks/useUsers';
import type { Person } from '@/types/connection.types';

interface PeopleSuggestionsCardProps {
  myUserId: number | undefined;
  firstDegreeConnections: Person[];
  title?: string;
  subtitle?: string;
  limit?: number;
  showQuickConnect?: boolean;
}

export function PeopleSuggestionsCard({
  myUserId,
  firstDegreeConnections,
  title = 'Fresh perspectives',
  subtitle = 'People you may know through your network',
  limit = 3,
  showQuickConnect = true,
}: PeopleSuggestionsCardProps) {
  const { suggestions, isLoading } = useSecondDegreeSuggestions(
    myUserId,
    firstDegreeConnections
  );
  const directoryQuery = useSearchMembers('', Boolean(myUserId));
  const sendRequestMutation = useSendConnectionRequest();
  const [quickUserId, setQuickUserId] = useState('');
  const [requestedIds, setRequestedIds] = useState<number[]>([]);

  const combinedSuggestions = useMemo(() => {
    const connectedSet = new Set(firstDegreeConnections.map((c) => c.userId));
    const seen = new Set<number>(connectedSet);
    if (myUserId) seen.add(myUserId);

    const items = suggestions.filter((item) => {
      if (seen.has(item.person.userId)) return false;
      seen.add(item.person.userId);
      return true;
    });

    for (const member of directoryQuery.data ?? []) {
      if (!seen.has(member.userId)) {
        seen.add(member.userId);
        items.push({ person: member, mutualConnections: [] });
      }
    }

    return items;
  }, [suggestions, directoryQuery.data, firstDegreeConnections, myUserId]);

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
        <CardTitle className="text-[17px] font-semibold text-[#17283F]">{title}</CardTitle>
        {subtitle && <p className="text-[12px] text-[#6B788B]">{subtitle}</p>}
      </CardHeader>

      <CardContent className="space-y-4">
        {isLoading && directoryQuery.isLoading ? (
          <div className="space-y-3">
            {[1, 2].map((i) => (
              <div key={i} className="flex items-center gap-3">
                <Skeleton className="h-11 w-11 rounded-full" />
                <div className="flex-1 space-y-1.5">
                  <Skeleton className="h-3.5 w-28" />
                  <Skeleton className="h-3 w-20" />
                </div>
              </div>
            ))}
          </div>
        ) : combinedSuggestions.length > 0 ? (
          <div className="space-y-4">
            {combinedSuggestions.slice(0, limit).map(({ person, mutualConnections }) => {
              const isSent = requestedIds.includes(person.userId);
              return (
                <div key={person.userId} className="flex items-start gap-3">
                  <Link to={`/profile/${person.userId}`} className="shrink-0">
                    <UserAvatar name={person.name} userId={person.userId} size="md" className="h-11 w-11" />
                  </Link>
                  <div className="min-w-0 flex-1">
                    <Link
                      to={`/profile/${person.userId}`}
                      className="block truncate text-[14px] font-semibold text-[#17283F] hover:text-[#1766DF] hover:underline"
                    >
                      {person.name}
                    </Link>
                    <p className="truncate text-[11px] text-[#6B788B]">
                      {mutualConnections.length > 0
                        ? `${mutualConnections.length} mutual · via ${mutualConnections[0].name}`
                        : `Member #${person.userId}`}
                    </p>
                    <Button
                      type="button"
                      variant="soft"
                      size="sm"
                      className="mt-2 h-9 px-4 text-[13px]"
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
                          <Check className="h-3.5 w-3.5" />
                          Pending
                        </>
                      ) : (
                        <>
                          <Plus className="h-3.5 w-3.5" />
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
          <div className="rounded-xl bg-[#F4F7FB] p-3.5 text-xs text-[#6B788B] leading-relaxed">
            No suggestions available yet. Connect with a member by ID below to grow your network.
          </div>
        )}

        {showQuickConnect && (
          <form onSubmit={handleQuickConnect} className="pt-3 border-t border-[#E5EAF1]">
            <p className="mb-2 text-xs font-semibold text-[#17283F]">Connect by Member ID</p>
            <div className="flex gap-2">
              <Input
                type="number"
                min={1}
                value={quickUserId}
                onChange={(e) => setQuickUserId(e.target.value)}
                placeholder="Member ID"
                className="h-9 bg-[#F4F7FB] text-xs"
              />
              <Button
                type="submit"
                variant="soft"
                size="sm"
                disabled={!quickUserId || sendRequestMutation.isPending}
                className="h-9 px-3.5 shrink-0"
              >
                {sendRequestMutation.isPending ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  'Send'
                )}
              </Button>
            </div>
          </form>
        )}

        <div className="border-t border-[#E5EAF1] pt-3">
          <Link
            to="/network"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#1766DF] hover:underline"
          >
            Discover more people
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
