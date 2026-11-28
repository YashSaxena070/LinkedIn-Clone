import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';
import { getAvatarTone, getInitials } from '@/utils/formatters';

interface UserAvatarProps {
  name?: string | null;
  userId?: number;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const SIZE_CLASSES = {
  xs: 'h-7 w-7 text-[11px]',
  sm: 'h-9 w-9 text-xs',
  md: 'h-11 w-11 text-sm',
  lg: 'h-16 w-16 text-lg',
  xl: 'h-24 w-24 text-2xl',
};

export function UserAvatar({ name, userId, size = 'md', className }: UserAvatarProps) {
  const initials = getInitials(name, userId);
  const tone = getAvatarTone(userId ?? name ?? '0');

  return (
    <Avatar className={cn(SIZE_CLASSES[size], 'ring-1 ring-black/[0.06]', className)}>
      <AvatarFallback className={cn(tone, 'font-semibold tracking-tight')}>
        {initials}
      </AvatarFallback>
    </Avatar>
  );
}

