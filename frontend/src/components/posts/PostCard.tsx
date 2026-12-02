import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Heart, Share2 } from 'lucide-react';
import { toast } from 'sonner';
import { UserAvatar } from '@/components/common/UserAvatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { useToggleLikePost } from '@/hooks/usePosts';
import { useMemberProfile } from '@/hooks/useUsers';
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

  const knownName =
    (isOwnPost ? authUser?.name : undefined) ||
    namesById[String(post.userId)] ||
    peopleByUserId[String(post.userId)]?.name;

  const memberProfileQuery = useMemberProfile(!knownName && post.userId > 0 ? post.userId : undefined);
  const authorName = knownName || memberProfileQuery.data?.name || `Member #${post.userId}`;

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
      toast.success('Post link copied to clipboard');
    } catch {
      toast.info(`Post path: /posts/${post.id}`);
    }
  };

  return (
    <>
      <Card className="overflow-hidden transition-shadow duration-200 hover:shadow-card-hover">
        <CardContent className="p-5 sm:p-6">
          {/* Author Header */}
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3.5 min-w-0">
              <Link to={`/profile/${post.userId}`} className="shrink-0">
                <UserAvatar name={authorName} userId={post.userId} size="md" className="h-[46px] w-[46px]" />
              </Link>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    to={`/profile/${post.userId}`}
                    className="truncate text-[15px] font-semibold text-[#17283F] hover:text-[#1766DF] hover:underline"
                  >
                    {authorName}
                  </Link>
                  {isOwnPost ? (
                    <Badge variant="default" className="text-[10px]">
                      You
                    </Badge>
                  ) : (
                    <span className="text-[12px] text-[#6B788B]">
                      &middot; Member #{post.userId}
                    </span>
                  )}
                </div>

                <TooltipProvider delayDuration={200}>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <p className="mt-0.5 inline-block text-[11px] text-[#6B788B] cursor-default">
                        {formatRelativeTime(post.createdAt)} &middot; Public &middot; Post #{post.id}
                      </p>
                    </TooltipTrigger>
                    <TooltipContent>{formatFullDateTime(post.createdAt)}</TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </div>
            </div>

            <Link
              to={`/profile/${post.userId}`}
              className="text-[13px] font-semibold text-[#1766DF] hover:underline shrink-0"
            >
              View profile
            </Link>
          </div>

          {/* Content */}
          <p className="mt-4 whitespace-pre-wrap break-words text-[14.5px] leading-[1.6] text-[#17283F]">
            {post.content}
          </p>

          {/* Optional Image */}
          {post.imageUrl && (
            <button
              type="button"
              onClick={() => setImageModalOpen(true)}
              className="mt-4 block w-full overflow-hidden rounded-xl border border-[#E5EAF1] bg-[#F4F7FB] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1766DF]"
            >
              <img
                src={post.imageUrl}
                alt={`Attachment for post ${post.id}`}
                loading="lazy"
                className="max-h-[420px] w-full object-cover transition-transform duration-300 hover:scale-[1.01]"
              />
            </button>
          )}

          {/* Action Bar */}
          <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#E5EAF1] pt-3">
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleToggleLike}
                disabled={toggleLikeMutation.isPending}
                className={cn(
                  'h-9 px-3 text-[13px] font-medium',
                  isLiked
                    ? 'bg-[#EBF2FF] text-[#1766DF] hover:bg-[#DCE8FC] hover:text-[#1766DF]'
                    : 'text-[#6B788B] hover:bg-[#F4F7FB] hover:text-[#17283F]'
                )}
              >
                <Heart className={cn('h-[18px] w-[18px]', isLiked && 'fill-[#1766DF]')} />
                {isLiked ? 'Liked' : 'Like'}
              </Button>

              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleCopyPostLink}
                className="h-9 px-3 text-[13px] font-medium text-[#6B788B] hover:bg-[#F4F7FB] hover:text-[#17283F]"
              >
                <Share2 className="h-[18px] w-[18px]" />
                Send
              </Button>
            </div>

            <Link
              to={`/posts/${post.id}`}
              className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[12px] font-semibold text-[#1766DF] hover:bg-[#EBF2FF] transition-colors"
            >
              Open post
              <ArrowUpRight className="h-3.5 w-3.5" />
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
              className="max-h-[82vh] w-full rounded-xl object-contain bg-[#102B50]"
            />
          </DialogContent>
        </Dialog>
      )}
    </>
  );
}
