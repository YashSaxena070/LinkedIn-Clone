import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: React.ReactNode;
  className?: string;
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#D7E0EC] bg-white px-6 py-10 text-center',
        className
      )}
    >
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#EBF2FF] text-[#1766DF]">
        <Icon className="h-6 w-6" />
      </div>
      <h3 className="text-[16px] font-bold text-[#17283F]">{title}</h3>
      <p className="mt-1.5 max-w-sm text-[13.5px] leading-relaxed text-[#6B788B]">
        {description}
      </p>
      {action && (
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">{action}</div>
      )}
    </div>
  );
}
