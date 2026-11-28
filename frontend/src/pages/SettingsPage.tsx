import { useEffect, useState, type FormEvent } from 'react';
import {
  CheckCircle2,
  Clock,
  Copy,
  KeyRound,
  LogOut,
  Server,
  Shield,
  Trash2,
  XCircle,
} from 'lucide-react';
import { toast } from 'sonner';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { env } from '@/config/env';
import { useAuth } from '@/hooks/useAuth';
import { useAppDispatch } from '@/store/hooks';
import { cacheUserIdentity, clearLikedCacheForUser } from '@/store/slices/authSlice';
import { clearActionHistory } from '@/store/slices/networkCacheSlice';
import { formatEpochSeconds, formatRemainingDuration } from '@/utils/formatters';

interface CapabilityRow {
  service: string;
  route: string;
  status: 'active' | 'internal' | 'absent';
  details: string;
}

const CAPABILITY_MATRIX: CapabilityRow[] = [
  {
    service: 'APIGateway',
    route: '/api/v1/*',
    status: 'active',
    details: 'Routes /users/**, /posts/**, /connections/**; validates JWT & injects X-User-Id.',
  },
  {
    service: 'userService',
    route: '/api/v1/users/auth/*',
    status: 'active',
    details: 'POST /signup, POST /login (JWT). No profile-edit, search, or password-reset APIs.',
  },
  {
    service: 'postsService',
    route: '/api/v1/posts/*',
    status: 'active',
    details: 'Create post (multipart JSON + image), get post by ID, get user posts, like/unlike.',
  },
  {
    service: 'ConnectionsService',
    route: '/api/v1/connections/*',
    status: 'active',
    details: 'Neo4j 1st-degree connections, send request, accept request, reject request.',
  },
  {
    service: 'uploader-service',
    route: 'Internal Feign (/uploads/file)',
    status: 'internal',
    details: 'Called by postsService during post creation (Cloudinary). Not exposed via Gateway.',
  },
  {
    service: 'notification-service',
    route: 'Kafka Consumer Only',
    status: 'internal',
    details: 'Consumes post_created_topic & post_liked_topic into DB; no REST or WebSocket controller.',
  },
  {
    service: 'Messaging / Jobs / Comments',
    route: 'Not implemented',
    status: 'absent',
    details: 'Intentionally omitted in UI because no backend services or endpoints exist.',
  },
];

export function SettingsPage() {
  const { user, token, likedPostIds, logout } = useAuth();
  const dispatch = useAppDispatch();

  const [displayNameInput, setDisplayNameInput] = useState(user?.name || '');
  const [remainingText, setRemainingText] = useState(() =>
    formatRemainingDuration(user?.tokenExpiresAt)
  );

  useEffect(() => {
    setDisplayNameInput(user?.name || '');
  }, [user?.name]);

  useEffect(() => {
    setRemainingText(formatRemainingDuration(user?.tokenExpiresAt));
    const timer = window.setInterval(() => {
      setRemainingText(formatRemainingDuration(user?.tokenExpiresAt));
    }, 30_000);
    return () => window.clearInterval(timer);
  }, [user?.tokenExpiresAt]);

  const handleSaveLocalLabel = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = displayNameInput.trim();
    if (!trimmed || !user) return;
    dispatch(
      cacheUserIdentity({
        userId: user.id,
        email: user.email,
        name: trimmed,
      })
    );
    toast.success('Local display name updated for this browser');
  };

  const handleCopyToken = async () => {
    if (!token) return;
    try {
      await navigator.clipboard.writeText(token);
      toast.success('JWT copied to clipboard');
    } catch {
      toast.error('Clipboard permission denied');
    }
  };

  const handleClearCaches = () => {
    if (user) {
      dispatch(clearLikedCacheForUser(user.id));
    }
    dispatch(clearActionHistory());
    toast.success('Cleared local liked-post and network activity caches');
  };

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <Card>
        <CardHeader>
          <CardTitle className="text-xl font-bold flex items-center gap-2">
            <Shield className="h-5 w-5 text-[#0A66C2]" />
            Account, Security &amp; Backend Status
          </CardTitle>
          <CardDescription>
            Inspect your active JWT session, manage browser caches, and review API Gateway capabilities.
          </CardDescription>
        </CardHeader>
      </Card>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 items-start">
        {/* Session & JWT Claims */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2">
              <KeyRound className="h-4 w-4 text-[#0A66C2]" />
              JWT Session Claims
            </CardTitle>
            <CardDescription>
              Decoded client-side from your <code className="rounded bg-[#EEF3F8] px-1 py-0.5">userService</code> access token.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2.5 rounded-xl bg-[#F8FAFC] p-4 text-xs border border-black/[0.06]">
              <div className="flex justify-between gap-2">
                <span className="text-[#5E5E5E]">Subject (User ID)</span>
                <span className="font-semibold text-[#191919]">#{user?.id}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#5E5E5E]">Email</span>
                <span className="font-semibold text-[#191919] truncate">{user?.email || '—'}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#5E5E5E]">Issued At</span>
                <span className="font-medium text-[#191919]">
                  {formatEpochSeconds(user?.tokenIssuedAt)}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#5E5E5E]">Expires At</span>
                <span className="font-medium text-[#191919]">
                  {formatEpochSeconds(user?.tokenExpiresAt)}
                </span>
              </div>
              <Separator />
              <div className="flex items-center justify-between gap-2 pt-0.5">
                <span className="inline-flex items-center gap-1 text-[#5E5E5E]">
                  <Clock className="h-3.5 w-3.5 text-[#0A66C2]" />
                  Token TTL
                </span>
                <Badge variant="default">{remainingText}</Badge>
              </div>
            </div>

            <form onSubmit={handleSaveLocalLabel} className="space-y-2">
              <Label htmlFor="local-name" className="text-xs">
                Local Display Name Label
              </Label>
              <div className="flex gap-2">
                <Input
                  id="local-name"
                  value={displayNameInput}
                  onChange={(e) => setDisplayNameInput(e.target.value)}
                  placeholder="Your display name (browser cache)"
                  className="h-9 text-sm"
                />
                <Button type="submit" variant="secondary" size="sm" className="h-9 shrink-0">
                  Save
                </Button>
              </div>
              <p className="text-[11px] text-[#5E5E5E]">
                JWT claims include <code className="bg-[#EEF3F8] px-1 rounded">sub</code> and{' '}
                <code className="bg-[#EEF3F8] px-1 rounded">email</code>; your name is hydrated on signup or via Connections Service.
              </p>
            </form>

            <div className="flex flex-wrap gap-2 pt-2 border-t border-black/[0.06]">
              <Button type="button" variant="outline-neutral" size="sm" onClick={handleCopyToken}>
                <Copy className="h-3.5 w-3.5" />
                Copy JWT
              </Button>

              <Button
                type="button"
                variant="outline-neutral"
                size="sm"
                onClick={handleClearCaches}
              >
                <Trash2 className="h-3.5 w-3.5" />
                Clear Cache ({likedPostIds.length} likes)
              </Button>

              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button type="button" variant="destructive" size="sm" className="ml-auto">
                    <LogOut className="h-3.5 w-3.5" />
                    Sign Out
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Sign out of LinkSphere?</AlertDialogTitle>
                    <AlertDialogDescription>
                      This removes your JWT access token from this browser and clears cached query data.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={logout}
                      className="bg-[#CC1016] hover:bg-[#A60D12]"
                    >
                      Sign Out
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </CardContent>
        </Card>

        {/* API Gateway & Capability Matrix */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2">
              <Server className="h-4 w-4 text-[#0A66C2]" />
              Microservices &amp; Gateway Map
            </CardTitle>
            <CardDescription>
              Configured Base URL:{' '}
              <code className="rounded bg-[#EEF3F8] px-1.5 py-0.5 text-[#191919]">
                {env.apiBaseUrl}
              </code>
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {CAPABILITY_MATRIX.map((row) => (
              <div
                key={row.service}
                className="rounded-xl border border-black/[0.07] bg-white p-3 space-y-1"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#191919]">{row.service}</span>
                  {row.status === 'active' ? (
                    <Badge variant="success" className="text-[10px]">
                      <CheckCircle2 className="h-3 w-3" />
                      Gateway Active
                    </Badge>
                  ) : row.status === 'internal' ? (
                    <Badge variant="warning" className="text-[10px]">
                      Internal Only
                    </Badge>
                  ) : (
                    <Badge variant="secondary" className="text-[10px]">
                      <XCircle className="h-3 w-3" />
                      Not In Backend
                    </Badge>
                  )}
                </div>
                <p className="text-[11px] font-mono text-[#0A66C2]">{row.route}</p>
                <p className="text-xs text-[#5E5E5E] leading-relaxed">{row.details}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

