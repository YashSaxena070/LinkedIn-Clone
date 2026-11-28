import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Share2, ThumbsUp } from 'lucide-react';
import { toast } from 'sonner';
import { UserAvatar } from '@/components/common/UserAvatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Separator } from '@/components/ui/separator';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { useToggleLikePost } from '@/hooks/usePosts';
import { cn } from '@/lib/utils';
import { useAppSelector } from '@/store/hooks';
import type { PostDto } from '@/types/post.types';
import { formatFullDateTime, formatRelativeTime } from '@/utils/formatters';

interface PostCardProps {
  post: PostDto;
}

export function PostCard({ post }: PostCardProps) {
  const [imageModalOpen, setImageModalOpen] = useState(false);

  const authUser = useAppSelector((state) => state.auth.user);
  const namesById = useAppSelector((state) => state.auth.namesById);
  const peopleByUserId = useAppSelector((state) => state.networkCache.peopleByUserId);
  const likedPostIds = useAppSelector((state) =>
    authUser ? state.auth.likedPostIdsByUser[String(authUser.id)] || [] : []
  );

  const toggleLikeMutation = useToggleLikePost();

  const isOwnPost = authUser?.id === post.userId;
  const isLiked = likedPostIds.includes(post.id);

  const authorName =
    (isOwnPost ? authUser?.name : undefined) ||
    namesById[String(post.userId)] ||
    peopleByUserId[String(post.userId)]?.name ||
    `User #${post.userId}`;

  const handleToggleLike = () => {
    toggleLikeMutation.mutate({
      postId: post.id,
      isCurrentlyLiked: isLiked,
    });
  };

  const handleCopyPostLink = async () => {
    const url = `${window.location.origin}/posts/${post.id}`;
    try {
      await navigator.clipboard.writeText(url);
      toast.success(`Copied link to Post #${post.id}`);
    } catch {
      toast.info(`Post path: /posts/${post.id}`);
    }
  };

  return (
    <>
      <Card className="overflow-hidden transition-shadow duration-200 hover:shadow-card-hover">
        <CardContent className="p-4 sm:p-5">
          {/* Author Header */}
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <Link to={`/profile/${post.userId}`} className="shrink-0">
                <UserAvatar name={authorName} userId={post.userId} size="md" />
              </Link>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1.5">
                  <Link
                    to={`/profile/${post.userId}`}
                    className="truncate text-sm font-semibold text-[#191919] hover:text-[#0A66C2] hover:underline"
                  >
                    {authorName}
                  </Link>
                  {isOwnPost ? (
                    <Badge variant="default" className="text-[10px] px-2 py-0">
                      You
                    </Badge>
                  ) : (
                    <Badge variant="outline" className="text-[10px] px-2 py-0">
                      ID #{post.userId}
                    </Badge>
                  )}
                </div>

                <TooltipProvider delayDuration={200}>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <p className="mt-0.5 inline-block text-xs text-[#5E5E5E] cursor-default">
                        {formatRelativeTime(post.createdAt)} &middot; Post #{post.id}
                      </p>
                    </TooltipTrigger>
                    <TooltipContent>{formatFullDateTime(post.createdAt)}</TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </div>
            </div>

            <Link
              to={`/posts/${post.id}`}
              className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-[#5E5E5E] hover:bg-[#EEF3F8] hover:text-[#0A66C2] transition-colors"
            >
              Details
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {/* Content */}
          <p className="mt-3.5 whitespace-pre-wrap break-words text-[14.5px] leading-[1.6] text-[#191919]">
            {post.content}
          </p>

          {/* Optional Image if returned by backend DTO */}
          {post.imageUrl && (
            <button
              type="button"
              onClick={() => setImageModalOpen(true)}
              className="mt-3.5 block w-full overflow-hidden rounded-xl border border-black/[0.08] bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0A66C2]"
            >
              <img
                src={post.imageUrl}
                alt={`Attachment for post ${post.id}`}
                loading="lazy"
                className="max-h-[420px] w-full object-cover transition-transform duration-300 hover:scale-[1.01]"
              />
            </button>
          )}

          <Separator className="my-3.5" />

          {/* Action Bar */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1 sm:gap-2">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleToggleLike}
                disabled={toggleLikeMutation.isPending}
                className={cn(
                  'rounded-lg px-3 font-semibold transition-colors',
                  isLiked
                    ? 'bg-[#EBF4FF] text-[#0A66C2] hover:bg-[#D6E8FF] hover:text-[#004182]'
                    : 'text-[#5E5E5E] hover:bg-black/[0.05] hover:text-[#191919]'
                )}
              >
                <ThumbsUp className={cn('h-4 w-4', isLiked && 'fill-[#0A66C2]')} />
                {isLiked ? 'Liked' : 'Like'}
              </Button>

              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleCopyPostLink}
                className="rounded-lg px-3 font-semibold text-[#5E5E5E] hover:bg-black/[0.05] hover:text-[#191919]"
              >
                <Share2 className="h-4 w-4" />
                Copy Link
              </Button>
            </div>

            <Link
              to={`/posts/${post.id}`}
              className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-[#5E5E5E] hover:bg-black/[0.04] hover:text-[#0A66C2]"
            >
              Open Post
            </Link>
          </div>
        </CardContent>
      </Card>

      {post.imageUrl && (
        <Dialog open={imageModalOpen} onOpenChange={setImageModalOpen}>
          <DialogContent className="max-w-3xl p-2 sm:p-3">
            <img
              src={post.imageUrl}
              alt={`Full view for post ${post.id}`}
              className="max-h-[82vh] w-full rounded-lg object-contain bg-slate-950"
            />
          </DialogContent>
        </Dialog>
      )}
    </>
  );
}
