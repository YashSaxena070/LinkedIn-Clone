import { cn } from '@/lib/utils';

interface BrandLogoProps {
  showWordmark?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function BrandLogo({
  showWordmark = true,
  size = 'md',
  className,
}: BrandLogoProps) {
  const iconSize =
    size === 'sm'
      ? 'h-8 w-8 rounded-[9px] text-lg'
      : size === 'lg'
        ? 'h-11 w-11 rounded-[12px] text-[26px]'
        : 'h-10 w-10 rounded-[11px] text-2xl';

  const textSize =
    size === 'sm' ? 'text-[19px]' : size === 'lg' ? 'text-[26px]' : 'text-[23px]';

  return (
    <div className={cn('inline-flex items-center gap-2.5 select-none', className)}>
      <div
        className={cn(
          'flex items-center justify-center bg-[#1766DF] text-white font-bold leading-none',
          iconSize
        )}
      >
        <span className="tracking-tighter">in</span>
      </div>
      {showWordmark && (
        <span className={cn('font-bold tracking-tight text-[#17283F]', textSize)}>
          LinkSphere
        </span>
      )}
    </div>
  );
}
