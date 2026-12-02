import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { usersService } from '@/services/users.service';
import { useAppDispatch } from '@/store/hooks';
import { cacheUserIdentity } from '@/store/slices/authSlice';
import { upsertPeople } from '@/store/slices/networkCacheSlice';

export function useSearchMembers(query: string, enabled = true) {
  const dispatch = useAppDispatch();
  const normalized = query.trim();

  const result = useQuery({
    queryKey: ['users', 'search', normalized],
    queryFn: () => usersService.searchMembers(normalized),
    enabled,
    staleTime: 30_000,
  });

  useEffect(() => {
    if (result.data && result.data.length > 0) {
      dispatch(upsertPeople(result.data));
      for (const person of result.data) {
        dispatch(cacheUserIdentity({ userId: person.userId, name: person.name }));
      }
    }
  }, [dispatch, result.data]);

  return result;
}

export function useMemberProfile(userId: number | undefined) {
  const dispatch = useAppDispatch();

  const result = useQuery({
    queryKey: ['users', 'detail', userId],
    queryFn: () => usersService.getMemberById(userId!),
    enabled: typeof userId === 'number' && userId > 0,
    staleTime: 5 * 60_000,
    retry: false,
  });

  useEffect(() => {
    if (result.data) {
      dispatch(upsertPeople([result.data]));
      dispatch(
        cacheUserIdentity({
          userId: result.data.userId,
          name: result.data.name,
        })
      );
    }
  }, [dispatch, result.data]);

  return result;
}

