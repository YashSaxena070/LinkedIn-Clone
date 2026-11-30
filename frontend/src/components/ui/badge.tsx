import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const badgeVariants = cva(
  'inline-flex items-center gap-1 rounded-[6px] border px-2.5 py-0.5 text-[11px] font-semibold transition-colors',
  {
    variants: {
      variant: {
        default: 'border-transparent bg-[#EBF2FF] text-[#1766DF]',
        secondary: 'border-transparent bg-[#F4F7FB] text-[#6B788B]',
        success: 'border-transparent bg-[#E8F6EF] text-[#237A50]',
        warning: 'border-amber-200 bg-amber-50 text-amber-800',
        destructive: 'border-transparent bg-[#FBE5E2] text-[#B8443D]',
        outline: 'border-[#E5EAF1] text-[#6B788B] bg-white',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
  VariantProps<typeof badgeVariants> { }

function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
