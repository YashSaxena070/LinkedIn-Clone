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
  const iconSize = size === 'sm' ? 'h-7 w-7' : size === 'lg' ? 'h-10 w-10' : 'h-8 w-8';
  const textSize = size === 'sm' ? 'text-base' : size === 'lg' ? 'text-2xl' : 'text-lg';

  return (
    <div className={cn('inline-flex items-center gap-2 select-none', className)}>
      <div
        className={cn(
          'flex items-center justify-center rounded-lg bg-[#0A66C2] text-white font-bold shadow-sm',
          iconSize
        )}
      >
        <span className="tracking-tighter leading-none">in</span>
      </div>
      {showWordmark && (
        <span className={cn('font-bold tracking-tight text-[#191919]', textSize)}>
          Link<span className="text-[#0A66C2]">Sphere</span>
        </span>
      )}
    </div>
  );
}

