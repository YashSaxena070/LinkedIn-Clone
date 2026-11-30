import { Link } from 'react-router-dom';
import { Check, Loader2, Network, Plus, X } from 'lucide-react';
import { UserAvatar } from '@/components/common/UserAvatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useSendConnectionRequest } from '@/hooks/useConnections';
import type { Person } from '@/types/connection.types';

const PASTEL_COVERS = [
  'bg-[#E2EAF9]',
  'bg-[#E7EFE8]',
  'bg-[#F2E9DF]',
  'bg-[#ECE5F5]',
  'bg-[#DCECF0]',
  'bg-[#E3EBFC]',
];

interface PersonCardProps {
  person: Person;
  isConnected?: boolean;
  isSelf?: boolean;
  mutualLabels?: string[];
  onExploreNetwork?: (person: Person) => void;
  onDismiss?: (userId: number) => void;
  variant?: 'tile' | 'compact';
}

export function PersonCard({
  person,
  isConnected = false,
  isSelf = false,
  mutualLabels,
  onExploreNetwork,
  onDismiss,
  variant = 'tile',
}: PersonCardProps) {
  const sendRequestMutation = useSendConnectionRequest();
  const coverBg = PASTEL_COVERS[Math.abs(person.userId) % PASTEL_COVERS.length];

  if (variant === 'compact') {
    return (
      <Card className="p-4 transition-shadow duration-200 hover:shadow-card-hover">
        <div className="flex items-start gap-3">
          <Link to={`/profile/${person.userId}`} className="shrink-0">
            <UserAvatar name={person.name} userId={person.userId} size="md" />
          </Link>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 flex-wrap">
              <Link
                to={`/profile/${person.userId}`}
                className="truncate text-[14px] font-semibold text-[#17283F] hover:text-[#1766DF] hover:underline"
              >
                {person.name}
              </Link>
              {isSelf && <Badge variant="default">You</Badge>}
              {isConnected && !isSelf && <Badge variant="success">Connected</Badge>}
            </div>

            <p className="mt-0.5 text-xs text-[#6B788B]">Member #{person.userId}</p>

            {mutualLabels && mutualLabels.length > 0 && (
              <p className="mt-1 text-[11px] text-[#1766DF] line-clamp-1">
                {mutualLabels.length} mutual &middot; {mutualLabels[0]}
              </p>
            )}
          </div>
        </div>

        <div className="mt-3.5 flex flex-wrap items-center gap-2">
          <Button asChild variant="outline-neutral" size="sm" className="flex-1 h-9">
            <Link to={`/profile/${person.userId}`}>View profile</Link>
          </Button>
          {!isSelf && !isConnected && (
            <Button
              type="button"
              variant="soft"
              size="sm"
              className="flex-1 h-9"
              disabled={sendRequestMutation.isPending || sendRequestMutation.isSuccess}
              onClick={() =>
                sendRequestMutation.mutate({ userId: person.userId, name: person.name })
              }
            >
              {sendRequestMutation.isPending ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : sendRequestMutation.isSuccess ? (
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
      </Card>
    );
  }

  return (
    <Card className="overflow-hidden transition-shadow duration-200 hover:shadow-card-hover flex flex-col justify-between">
      <div>
        {/* Pastel Header Strip matching Figma Network Recommendation tiles */}
        <div className={`relative h-[62px] ${coverBg}`}>
          {onDismiss && (
            <button
              type="button"
              onClick={() => onDismiss(person.userId)}
              aria-label={`Dismiss ${person.name}`}
              className="absolute right-2.5 top-2.5 flex h-7 w-7 items-center justify-center rounded-full text-[#6B788B] transition-colors hover:bg-white/70 hover:text-[#17283F]"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="px-5 pb-4">
          <div className="-mt-8 flex items-end justify-between gap-2">
            <Link to={`/profile/${person.userId}`} className="rounded-full ring-4 ring-white bg-white">
              <UserAvatar name={person.name} userId={person.userId} size="lg" className="h-16 w-16" />
            </Link>
            {isSelf && <Badge variant="default">You</Badge>}
            {isConnected && !isSelf && <Badge variant="success">Connected</Badge>}
          </div>

          <div className="mt-3">
            <Link
              to={`/profile/${person.userId}`}
              className="block truncate text-[17px] font-semibold text-[#17283F] hover:text-[#1766DF] hover:underline"
            >
              {person.name}
            </Link>
            <p className="mt-0.5 text-[12px] text-[#6B788B]">Member #{person.userId}</p>
            {mutualLabels && mutualLabels.length > 0 ? (
              <p className="mt-2 text-[11px] text-[#6B788B] line-clamp-1">
                {mutualLabels.length} mutual connection{mutualLabels.length > 1 ? 's' : ''} ({mutualLabels[0]})
              </p>
            ) : (
              <p className="mt-2 text-[11px] text-[#6B788B]">
                LinkSphere member
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="px-5 pb-5 flex items-center gap-2">
        {!isSelf && !isConnected ? (
          <Button
            type="button"
            variant="soft"
            size="sm"
            className="w-full"
            disabled={sendRequestMutation.isPending || sendRequestMutation.isSuccess}
            onClick={() =>
              sendRequestMutation.mutate({ userId: person.userId, name: person.name })
            }
          >
            {sendRequestMutation.isPending ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : sendRequestMutation.isSuccess ? (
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
        ) : (
          <Button asChild variant="soft" size="sm" className="flex-1">
            <Link to={`/profile/${person.userId}`}>View profile</Link>
          </Button>
        )}

        {onExploreNetwork && (
          <Button
            type="button"
            variant="outline-neutral"
            size="sm"
            onClick={() => onExploreNetwork(person)}
            title="View this member's connections"
            className="px-2.5"
          >
            <Network className="h-3.5 w-3.5 text-[#6B788B]" />
          </Button>
        )}
      </div>
    </Card>
  );
}
