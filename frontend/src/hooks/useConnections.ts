import { useMutation, useQueries, useQuery } from '@tanstack/react-query';
import { useEffect, useMemo } from 'react';
import { toast } from 'sonner';
import { parseApiError } from '@/lib/error';
import { queryClient } from '@/lib/queryClient';
import { connectionsService } from '@/services/connections.service';
import { useAppDispatch } from '@/store/hooks';
import { cacheUserIdentity } from '@/store/slices/authSlice';
import { recordConnectionAction, upsertPeople } from '@/store/slices/networkCacheSlice';
import type { Person } from '@/types/connection.types';

export interface SecondDegreeSuggestion {
  person: Person;
  mutualConnections: Person[];
}

export function useFirstDegreeConnections(userId: number | undefined) {
  const dispatch = useAppDispatch();

  const query = useQuery({
    queryKey: ['connections', 'first-degree', userId],
    queryFn: () => connectionsService.getFirstDegreeConnections(userId!),
    enabled: typeof userId === 'number' && userId > 0,
  });

  useEffect(() => {
    if (query.data && query.data.length > 0) {
      dispatch(upsertPeople(query.data));
      for (const person of query.data) {
        dispatch(cacheUserIdentity({ userId: person.userId, name: person.name }));
      }
    }
  }, [dispatch, query.data]);

  return query;
}

export function useSecondDegreeSuggestions(
  myUserId: number | undefined,
  firstDegreeConnections: Person[]
) {
  const dispatch = useAppDispatch();
  const sampleConnections = useMemo(
    () => firstDegreeConnections.slice(0, 10),
    [firstDegreeConnections]
  );

  const neighborQueries = useQueries({
    queries: sampleConnections.map((conn) => ({
      queryKey: ['connections', 'first-degree', conn.userId],
      queryFn: () => connectionsService.getFirstDegreeConnections(conn.userId),
      enabled: Boolean(myUserId) && conn.userId > 0,
      staleTime: 60_000,
    })),
  });

  useEffect(() => {
    const allPeople: Person[] = [];
    for (const q of neighborQueries) {
      if (q.data) {
        allPeople.push(...q.data);
      }
    }
    if (allPeople.length > 0) {
      dispatch(upsertPeople(allPeople));
      for (const person of allPeople) {
        dispatch(cacheUserIdentity({ userId: person.userId, name: person.name }));
      }
    }
  }, [dispatch, neighborQueries]);

  const suggestions = useMemo<SecondDegreeSuggestion[]>(() => {
    if (!myUserId) return [];
    const directIds = new Set(firstDegreeConnections.map((p) => p.userId));
    directIds.add(myUserId);

    const map = new Map<number, SecondDegreeSuggestion>();

    neighborQueries.forEach((q, idx) => {
      const via = sampleConnections[idx];
      if (!q.data || !via) return;
      for (const candidate of q.data) {
        if (directIds.has(candidate.userId)) continue;
        const existing = map.get(candidate.userId);
        if (existing) {
          if (!existing.mutualConnections.some((m) => m.userId === via.userId)) {
            existing.mutualConnections.push(via);
          }
        } else {
          map.set(candidate.userId, {
            person: candidate,
            mutualConnections: [via],
          });
        }
      }
    });

    return Array.from(map.values()).sort(
      (a, b) => b.mutualConnections.length - a.mutualConnections.length
    );
  }, [firstDegreeConnections, myUserId, neighborQueries, sampleConnections]);

  const isLoading = neighborQueries.some((q) => q.isLoading);

  return { suggestions, isLoading };
}

export function useSendConnectionRequest() {
  const dispatch = useAppDispatch();

  return useMutation({
    mutationFn: ({ userId }: { userId: number; name?: string }) =>
      connectionsService.sendConnectionRequest(userId),
    onSuccess: (_, variables) => {
      dispatch(
        recordConnectionAction({
          action: 'request',
          targetUserId: variables.userId,
          targetName: variables.name,
        })
      );
      toast.success(`Connection request sent to User #${variables.userId}`);
    },
    onError: (error) => {
      toast.error(parseApiError(error).message);
    },
  });
}

export function useAcceptConnectionRequest() {
  const dispatch = useAppDispatch();

  return useMutation({
    mutationFn: ({ userId }: { userId: number; name?: string }) =>
      connectionsService.acceptConnectionRequest(userId),
    onSuccess: (_, variables) => {
      dispatch(
        recordConnectionAction({
          action: 'accept',
          targetUserId: variables.userId,
          targetName: variables.name,
        })
      );
      queryClient.invalidateQueries({ queryKey: ['connections'] });
      queryClient.invalidateQueries({ queryKey: ['feed'] });
      toast.success(`Accepted connection request from User #${variables.userId}`);
    },
    onError: (error) => {
      toast.error(parseApiError(error).message);
    },
  });
}

export function useRejectConnectionRequest() {
  const dispatch = useAppDispatch();

  return useMutation({
    mutationFn: ({ userId }: { userId: number; name?: string }) =>
      connectionsService.rejectConnectionRequest(userId),
    onSuccess: (_, variables) => {
      dispatch(
        recordConnectionAction({
          action: 'reject',
          targetUserId: variables.userId,
          targetName: variables.name,
        })
      );
      toast.info(`Rejected connection request from User #${variables.userId}`);
    },
    onError: (error) => {
      toast.error(parseApiError(error).message);
    },
  });
}

