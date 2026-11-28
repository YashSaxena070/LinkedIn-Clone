import { useState } from 'react';
import { FileText } from 'lucide-react';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorBanner } from '@/components/common/ErrorBanner';
import { FeedSkeletonList } from '@/components/common/LoadingSkeletons';
import { Button } from '@/components/ui/button';
import { parseApiError } from '@/lib/error';
import type { PostDto } from '@/types/post.types';
import { PostCard } from './PostCard';

interface PostListProps {
  posts: PostDto[];
  isLoading: boolean;
  error?: unknown;
  onRetry?: () => void;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyAction?: React.ReactNode;
  pageSize?: number;
}

export function PostList({
  posts,
  isLoading,
  error,
  onRetry,
  emptyTitle = 'No posts yet',
  emptyDescription = 'Publish your first post above or connect with colleagues to see their updates.',
  emptyAction,
  pageSize = 10,
}: PostListProps) {
  const [visibleCount, setVisibleCount] = useState(pageSize);

  if (isLoading) {
    return <FeedSkeletonList count={3} />;
  }

  if (error) {
    return (
      <ErrorBanner
        title="Could not load posts"
        message={parseApiError(error).message}
        onRetry={onRetry}
      />
    );
  }

  if (posts.length === 0) {
    return (
      <EmptyState
        icon={FileText}
        title={emptyTitle}
        description={emptyDescription}
        action={emptyAction}
      />
    );
  }

  const visiblePosts = posts.slice(0, visibleCount);
  const hasMore = visibleCount < posts.length;

  return (
    <div className="space-y-3">
      {visiblePosts.map((post) => (
        <PostCard key={post.id} post={post} />
      ))}

      {hasMore && (
        <div className="flex justify-center pt-2">
          <Button
            type="button"
            variant="outline-neutral"
            size="pill"
            onClick={() => setVisibleCount((c) => c + pageSize)}
          >
            Show more posts ({posts.length - visibleCount} remaining)
          </Button>
        </div>
      )}
    </div>
  );
}

