import { Link } from 'react-router-dom';
import { Check, Loader2, Network, UserPlus } from 'lucide-react';
import { UserAvatar } from '@/components/common/UserAvatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useSendConnectionRequest } from '@/hooks/useConnections';
import type { Person } from '@/types/connection.types';

interface PersonCardProps {
  person: Person;
  isConnected?: boolean;
  isSelf?: boolean;
  mutualLabels?: string[];
  onExploreNetwork?: (person: Person) => void;
}

export function PersonCard({
  person,
  isConnected = false,
  isSelf = false,
  mutualLabels,
  onExploreNetwork,
}: PersonCardProps) {
  const sendRequestMutation = useSendConnectionRequest();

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
              className="truncate text-sm font-semibold text-[#191919] hover:text-[#0A66C2] hover:underline"
            >
              {person.name}
            </Link>
            {isSelf && <Badge variant="default">You</Badge>}
            {isConnected && !isSelf && <Badge variant="success">1st</Badge>}
          </div>

          <p className="mt-0.5 text-xs text-[#5E5E5E]">User ID #{person.userId}</p>

          {mutualLabels && mutualLabels.length > 0 && (
            <p className="mt-1.5 text-xs text-[#5E5E5E] line-clamp-1">
              Mutual: {mutualLabels.join(', ')}
            </p>
          )}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <Button asChild variant="outline-neutral" size="pill-sm" className="flex-1">
          <Link to={`/profile/${person.userId}`}>View Profile</Link>
        </Button>

        {!isSelf && !isConnected && (
          <Button
            type="button"
            variant="outline"
            size="pill-sm"
            className="flex-1"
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
                <UserPlus className="h-3.5 w-3.5" />
                Connect
              </>
            )}
          </Button>
        )}

        {onExploreNetwork && (
          <Button
            type="button"
            variant="secondary"
            size="pill-sm"
            onClick={() => onExploreNetwork(person)}
            title="Inspect 1st-degree connections of this user"
          >
            <Network className="h-3.5 w-3.5" />
            Graph
          </Button>
        )}
      </div>
    </Card>
  );
}

