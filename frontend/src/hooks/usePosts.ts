import { useMutation, useQuery } from '@tanstack/react-query';
import { toast } from 'sonner';
import { parseApiError } from '@/lib/error';
import { queryClient } from '@/lib/queryClient';
import { postsService } from '@/services/posts.service';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { markPostLiked, markPostUnliked } from '@/store/slices/authSlice';
import type { CreatePostPayload } from '@/types/post.types';

export function useUserPosts(userId: number | undefined) {
  return useQuery({
    queryKey: ['posts', 'user', userId],
    queryFn: async () => {
      const posts = await postsService.getAllPostsOfUser(userId!);
      return [...posts].sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    },
    enabled: typeof userId === 'number' && userId > 0,
  });
}

export function usePostById(postId: number | undefined) {
  return useQuery({
    queryKey: ['posts', 'detail', postId],
    queryFn: () => postsService.getPostById(postId!),
    enabled: typeof postId === 'number' && postId > 0,
  });
}

export function useSearchPosts(query: string, enabled = true) {
  const normalized = query.trim();
  return useQuery({
    queryKey: ['posts', 'search', normalized],
    queryFn: () => postsService.searchPosts(normalized),
    enabled,
    staleTime: 30_000,
  });
}

export function useCreatePost() {
  return useMutation({
    mutationFn: (payload: CreatePostPayload) => postsService.createPost(payload),
    onSuccess: (createdPost) => {
      queryClient.invalidateQueries({ queryKey: ['posts', 'user', createdPost.userId] });
      queryClient.invalidateQueries({ queryKey: ['feed'] });
      toast.success('Post published to your network');
    },
    onError: (error) => {
      toast.error(parseApiError(error).message);
    },
  });
}

export function useToggleLikePost() {
  const dispatch = useAppDispatch();
  const currentUserId = useAppSelector((state) => state.auth.user?.id);

  return useMutation({
    mutationFn: async ({ postId, isCurrentlyLiked }: { postId: number; isCurrentlyLiked: boolean }) => {
      if (isCurrentlyLiked) {
        await postsService.unlikePost(postId);
      } else {
        await postsService.likePost(postId);
      }
      return { postId, nextLiked: !isCurrentlyLiked };
    },
    onMutate: ({ postId, isCurrentlyLiked }) => {
      if (!currentUserId) return;
      if (isCurrentlyLiked) {
        dispatch(markPostUnliked({ userId: currentUserId, postId }));
      } else {
        dispatch(markPostLiked({ userId: currentUserId, postId }));
      }
    },
    onError: (error, variables) => {
      const parsed = parseApiError(error);
      const msg = parsed.message.toLowerCase();

      if (currentUserId) {
        if (!variables.isCurrentlyLiked && msg.includes('cannot like the post again')) {
          dispatch(markPostLiked({ userId: currentUserId, postId: variables.postId }));
          toast.info('Synced: you have already liked this post.');
          return;
        }
        if (variables.isCurrentlyLiked && msg.includes('have not liked yet')) {
          dispatch(markPostUnliked({ userId: currentUserId, postId: variables.postId }));
          toast.info('Synced: this post was not liked yet.');
          return;
        }

        // Revert optimistic update on genuine failure
        if (variables.isCurrentlyLiked) {
          dispatch(markPostLiked({ userId: currentUserId, postId: variables.postId }));
        } else {
          dispatch(markPostUnliked({ userId: currentUserId, postId: variables.postId }));
        }
      }

      toast.error(parsed.message);
    },
  });
}
