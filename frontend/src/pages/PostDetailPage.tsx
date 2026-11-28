import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, Hash, User } from 'lucide-react';
import { ErrorBanner } from '@/components/common/ErrorBanner';
import { PostCardSkeleton } from '@/components/common/LoadingSkeletons';
import { PostCard } from '@/components/posts/PostCard';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { usePostById } from '@/hooks/usePosts';
import { parseApiError } from '@/lib/error';
import { formatFullDateTime } from '@/utils/formatters';

export function PostDetailPage() {
  const { postId } = useParams<{ postId: string }>();
  const numericPostId = postId ? Number(postId) : undefined;
  const validId =
    numericPostId && Number.isInteger(numericPostId) && numericPostId > 0
      ? numericPostId
      : undefined;

  const postQuery = usePostById(validId);

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <div className="flex items-center justify-between">
        <Button asChild variant="ghost" size="sm">
          <Link to="/">
            <ArrowLeft className="h-4 w-4" />
            Back to Feed
          </Link>
        </Button>
      </div>

      {!validId ? (
        <ErrorBanner
          title="Invalid Post ID"
          message="Provide a valid numeric Post ID in the URL."
        />
      ) : postQuery.isLoading ? (
        <PostCardSkeleton />
      ) : postQuery.isError ? (
        <ErrorBanner
          title={`Unable to load Post #${validId}`}
          message={parseApiError(postQuery.error).message}
          onRetry={() => void postQuery.refetch()}
        />
      ) : postQuery.data ? (
        <>
          <PostCard post={postQuery.data} />

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Post Metadata (Posts Service)</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 gap-3 sm:grid-cols-3 text-xs">
              <div className="rounded-lg bg-[#F8FAFC] p-3">
                <p className="text-[#5E5E5E] flex items-center gap-1">
                  <Hash className="h-3.5 w-3.5" />
                  Post ID
                </p>
                <p className="mt-1 font-semibold text-[#191919]">{postQuery.data.id}</p>
              </div>
              <div className="rounded-lg bg-[#F8FAFC] p-3">
                <p className="text-[#5E5E5E] flex items-center gap-1">
                  <User className="h-3.5 w-3.5" />
                  Author User ID
                </p>
                <Link
                  to={`/profile/${postQuery.data.userId}`}
                  className="mt-1 inline-block font-semibold text-[#0A66C2] hover:underline"
                >
                  User #{postQuery.data.userId}
                </Link>
              </div>
              <div className="rounded-lg bg-[#F8FAFC] p-3">
                <p className="text-[#5E5E5E] flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5" />
                  Created At
                </p>
                <p className="mt-1 font-semibold text-[#191919]">
                  {formatFullDateTime(postQuery.data.createdAt)}
                </p>
              </div>
            </CardContent>
          </Card>
        </>
      ) : null}
    </div>
  );
}

