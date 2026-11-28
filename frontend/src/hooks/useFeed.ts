import { useQueries } from '@tanstack/react-query';
import { useCallback, useMemo } from 'react';
import { postsService } from '@/services/posts.service';
import { useFirstDegreeConnections } from '@/hooks/useConnections';
import { useAppSelector } from '@/store/hooks';
import type { PostDto } from '@/types/post.types';

export function useFeed(sortOrder: 'newest' | 'oldest' = 'newest', scope: 'all' | 'mine' = 'all') {
  const user = useAppSelector((state) => state.auth.user);
  const myUserId = user?.id;

  const connectionsQuery = useFirstDegreeConnections(myUserId);
  const connections = connectionsQuery.data ?? [];

  const targetUserIds = useMemo(() => {
    if (!myUserId) return [];
    if (scope === 'mine') return [myUserId];
    const unique = new Set<number>([myUserId]);
    for (const c of connections) {
      unique.add(c.userId);
    }
    return Array.from(unique);
  }, [connections, myUserId, scope]);

  const postQueries = useQueries({
    queries: targetUserIds.map((uid) => ({
      queryKey: ['posts', 'user', uid],
      queryFn: () => postsService.getAllPostsOfUser(uid),
      enabled: uid > 0,
      staleTime: 30_000,
    })),
  });

  const posts = useMemo<PostDto[]>(() => {
    const byId = new Map<number, PostDto>();
    for (const q of postQueries) {
      if (q.data) {
        for (const p of q.data) {
          byId.set(p.id, p);
        }
      }
    }
    return Array.from(byId.values()).sort((a, b) => {
      const diff = new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      return sortOrder === 'newest' ? diff : -diff;
    });
  }, [postQueries, sortOrder]);

  const isLoading =
    connectionsQuery.isLoading ||
    (targetUserIds.length > 0 && postQueries.some((q) => q.isLoading));
  const isFetching =
    connectionsQuery.isFetching || postQueries.some((q) => q.isFetching);
  const firstError =
    connectionsQuery.error || postQueries.find((q) => q.error)?.error || null;

  const refetchAll = useCallback(async () => {
    await connectionsQuery.refetch();
    await Promise.all(postQueries.map((q) => q.refetch()));
  }, [connectionsQuery, postQueries]);

  return {
    posts,
    connections,
    isLoading,
    isFetching,
    error: firstError,
    refetchAll,
  };
}

