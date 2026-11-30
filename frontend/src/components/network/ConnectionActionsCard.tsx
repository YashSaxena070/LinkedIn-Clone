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
      .number({ invalid_type_error: 'Enter a valid numeric Member ID' })
      .int('Member ID must be a whole number')
      .positive('Member ID must be greater than 0')
      .refine((id) => !myUserId || id !== myUserId, {
        message: 'Target Member ID cannot be your own ID.',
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
            <CardTitle>Invitations &amp; Requests</CardTitle>
            <CardDescription className="mt-1">
              Send a connection request or respond to one using a Member ID.
            </CardDescription>
          </div>
          <Badge variant="default">Your ID #{authUser?.id}</Badge>
        </div>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="send" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="send">Send Request</TabsTrigger>
            <TabsTrigger value="accept">Accept</TabsTrigger>
            <TabsTrigger value="reject">Ignore</TabsTrigger>
          </TabsList>

          <TabsContent value="send">
            <form
              onSubmit={sendForm.handleSubmit((data) =>
                sendMutation.mutate(
                  { userId: data.targetUserId },
                  { onSuccess: () => sendForm.reset() }
                )
              )}
              className="space-y-2.5 pt-1"
            >
              <Label htmlFor="send-user-id" className="text-xs font-semibold text-[#17283F]">
                Recipient Member ID
              </Label>
              <div className="flex gap-2">
                <Input
                  id="send-user-id"
                  type="number"
                  min={1}
                  placeholder="e.g. 2"
                  className="bg-[#F4F7FB]"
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
                <p className="text-xs text-[#B8443D]">
                  {sendForm.formState.errors.targetUserId.message}
                </p>
              )}
              <p className="text-xs text-[#6B788B]">
                Send a connection invitation to another LinkSphere member.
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
              className="space-y-2.5 pt-1"
            >
              <Label htmlFor="accept-user-id" className="text-xs font-semibold text-[#17283F]">
                Sender Member ID
              </Label>
              <div className="flex gap-2">
                <Input
                  id="accept-user-id"
                  type="number"
                  min={1}
                  placeholder="Sender's Member ID"
                  className="bg-[#F4F7FB]"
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
                <p className="text-xs text-[#B8443D]">
                  {acceptForm.formState.errors.targetUserId.message}
                </p>
              )}
              <p className="text-xs text-[#6B788B]">
                Accept an incoming invitation using the sender&apos;s Member ID.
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
              className="space-y-2.5 pt-1"
            >
              <Label htmlFor="reject-user-id" className="text-xs font-semibold text-[#17283F]">
                Sender Member ID
              </Label>
              <div className="flex gap-2">
                <Input
                  id="reject-user-id"
                  type="number"
                  min={1}
                  placeholder="Sender's Member ID"
                  className="bg-[#F4F7FB]"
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
                  Ignore
                </Button>
              </div>
              {rejectForm.formState.errors.targetUserId && (
                <p className="text-xs text-[#B8443D]">
                  {rejectForm.formState.errors.targetUserId.message}
                </p>
              )}
              <p className="text-xs text-[#6B788B]">
                Decline an incoming invitation using the sender&apos;s Member ID.
              </p>
            </form>
          </TabsContent>
        </Tabs>

        {actionHistory.length > 0 && (
          <div className="mt-4 pt-3.5 border-t border-[#E5EAF1]">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#6B788B] mb-2">
              Recent activity
            </p>
            <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
              {actionHistory.slice(0, 5).map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between rounded-lg bg-[#F4F7FB] px-3 py-2 text-xs"
                >
                  <span className="flex items-center gap-2 text-[#17283F]">
                    <Check className="h-3.5 w-3.5 text-[#1766DF]" />
                    <span className="capitalize font-semibold">{item.action}</span>
                    <span>
                      {item.targetName
                        ? `${item.targetName} (#${item.targetUserId})`
                        : `Member #${item.targetUserId}`}
                    </span>
                  </span>
                  <span className="text-[#6B788B]">{formatRelativeTime(item.timestamp)}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
