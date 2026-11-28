import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Check, Loader2, UserCheck, UserPlus, UserX } from 'lucide-react';
import { z } from 'zod';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  useAcceptConnectionRequest,
  useRejectConnectionRequest,
  useSendConnectionRequest,
} from '@/hooks/useConnections';
import { useAppSelector } from '@/store/hooks';
import { formatRelativeTime } from '@/utils/formatters';

function buildUserIdSchema(myUserId?: number) {
  return z.object({
    targetUserId: z.coerce
      .number({ invalid_type_error: 'Enter a valid numeric User ID' })
      .int('User ID must be a whole number')
      .positive('User ID must be greater than 0')
      .refine((id) => !myUserId || id !== myUserId, {
        message: 'Target User ID cannot be your own ID.',
      }),
  });
}

export function ConnectionActionsCard() {
  const authUser = useAppSelector((state) => state.auth.user);
  const actionHistory = useAppSelector((state) => state.networkCache.actionHistory);

  const schema = buildUserIdSchema(authUser?.id);
  type FormValues = z.infer<typeof schema>;

  const sendForm = useForm<FormValues>({ resolver: zodResolver(schema) });
  const acceptForm = useForm<FormValues>({ resolver: zodResolver(schema) });
  const rejectForm = useForm<FormValues>({ resolver: zodResolver(schema) });

  const sendMutation = useSendConnectionRequest();
  const acceptMutation = useAcceptConnectionRequest();
  const rejectMutation = useRejectConnectionRequest();

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <CardTitle>Connection Actions by User ID</CardTitle>
            <CardDescription className="mt-1">
              Directly invoke Connections Service endpoints (`request`, `accept`, `reject`).
            </CardDescription>
          </div>
          <Badge variant="outline">Your ID #{authUser?.id}</Badge>
        </div>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="send" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="send">Send Request</TabsTrigger>
            <TabsTrigger value="accept">Accept</TabsTrigger>
            <TabsTrigger value="reject">Reject</TabsTrigger>
          </TabsList>

          <TabsContent value="send">
            <form
              onSubmit={sendForm.handleSubmit((data) =>
                sendMutation.mutate(
                  { userId: data.targetUserId },
                  { onSuccess: () => sendForm.reset() }
                )
              )}
              className="space-y-3 pt-1"
            >
              <div>
                <Label htmlFor="send-user-id">Recipient User ID</Label>
                <div className="mt-1.5 flex gap-2">
                  <Input
                    id="send-user-id"
                    type="number"
                    min={1}
                    placeholder="e.g. 2"
                    {...sendForm.register('targetUserId')}
                  />
                  <Button type="submit" disabled={sendMutation.isPending} className="shrink-0">
                    {sendMutation.isPending ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <UserPlus className="h-4 w-4" />
                    )}
                    Send
                  </Button>
                </div>
                {sendForm.formState.errors.targetUserId && (
                  <p className="mt-1 text-xs text-[#CC1016]">
                    {sendForm.formState.errors.targetUserId.message}
                  </p>
                )}
              </div>
              <p className="text-xs text-[#5E5E5E]">
                Calls <code className="rounded bg-[#EEF3F8] px-1 py-0.5">POST /connections/core/request/{'{userId}'}</code>.
              </p>
            </form>
          </TabsContent>

          <TabsContent value="accept">
            <form
              onSubmit={acceptForm.handleSubmit((data) =>
                acceptMutation.mutate(
                  { userId: data.targetUserId },
                  { onSuccess: () => acceptForm.reset() }
                )
              )}
              className="space-y-3 pt-1"
            >
              <div>
                <Label htmlFor="accept-user-id">Sender User ID</Label>
                <div className="mt-1.5 flex gap-2">
                  <Input
                    id="accept-user-id"
                    type="number"
                    min={1}
                    placeholder="Sender's User ID"
                    {...acceptForm.register('targetUserId')}
                  />
                  <Button type="submit" disabled={acceptMutation.isPending} className="shrink-0">
                    {acceptMutation.isPending ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <UserCheck className="h-4 w-4" />
                    )}
                    Accept
                  </Button>
                </div>
                {acceptForm.formState.errors.targetUserId && (
                  <p className="mt-1 text-xs text-[#CC1016]">
                    {acceptForm.formState.errors.targetUserId.message}
                  </p>
                )}
              </div>
              <p className="text-xs text-[#5E5E5E]">
                Accepts an incoming request via <code className="rounded bg-[#EEF3F8] px-1 py-0.5">POST /connections/core/accept/{'{userId}'}</code>.
              </p>
            </form>
          </TabsContent>

          <TabsContent value="reject">
            <form
              onSubmit={rejectForm.handleSubmit((data) =>
                rejectMutation.mutate(
                  { userId: data.targetUserId },
                  { onSuccess: () => rejectForm.reset() }
                )
              )}
              className="space-y-3 pt-1"
            >
              <div>
                <Label htmlFor="reject-user-id">Sender User ID</Label>
                <div className="mt-1.5 flex gap-2">
                  <Input
                    id="reject-user-id"
                    type="number"
                    min={1}
                    placeholder="Sender's User ID"
                    {...rejectForm.register('targetUserId')}
                  />
                  <Button
                    type="submit"
                    variant="destructive"
                    disabled={rejectMutation.isPending}
                    className="shrink-0"
                  >
                    {rejectMutation.isPending ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <UserX className="h-4 w-4" />
                    )}
                    Reject
                  </Button>
                </div>
                {rejectForm.formState.errors.targetUserId && (
                  <p className="mt-1 text-xs text-[#CC1016]">
                    {rejectForm.formState.errors.targetUserId.message}
                  </p>
                )}
              </div>
              <p className="text-xs text-[#5E5E5E]">
                Declines an incoming request via <code className="rounded bg-[#EEF3F8] px-1 py-0.5">POST /connections/core/reject/{'{userId}'}</code>.
              </p>
            </form>
          </TabsContent>
        </Tabs>

        {actionHistory.length > 0 && (
          <div className="mt-4 pt-3 border-t border-black/[0.06]">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#5E5E5E] mb-2">
              Recent Activity
            </p>
            <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
              {actionHistory.slice(0, 5).map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between rounded-lg bg-[#F8FAFC] px-2.5 py-1.5 text-xs"
                >
                  <span className="flex items-center gap-1.5 text-[#191919]">
                    <Check className="h-3.5 w-3.5 text-[#0A66C2]" />
                    <span className="capitalize font-medium">{item.action}</span>
                    <span>
                      {item.targetName
                        ? `${item.targetName} (#${item.targetUserId})`
                        : `User #${item.targetUserId}`}
                    </span>
                  </span>
                  <span className="text-[#5E5E5E]">{formatRelativeTime(item.timestamp)}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

