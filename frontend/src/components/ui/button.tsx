import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-semibold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        default: 'bg-[#0A66C2] text-white hover:bg-[#004182] shadow-sm',
        destructive: 'bg-[#CC1016] text-white hover:bg-[#A60D12] shadow-sm',
        outline:
          'border border-[#0A66C2] bg-white text-[#0A66C2] hover:bg-[#EBF4FF] hover:text-[#004182]',
        'outline-neutral':
          'border border-black/15 bg-white text-[#191919] hover:bg-black/[0.04]',
        secondary: 'bg-[#EEF3F8] text-[#191919] hover:bg-[#E2EAF2]',
        ghost: 'text-[#5E5E5E] hover:bg-black/[0.05] hover:text-[#191919]',
        link: 'text-[#0A66C2] underline-offset-4 hover:underline',
      },
      size: {
        default: 'h-10 px-4 py-2',
        sm: 'h-8 rounded-lg px-3 text-xs',
        lg: 'h-11 rounded-lg px-6',
        pill: 'h-9 rounded-full px-4',
        'pill-sm': 'h-8 rounded-full px-3.5 text-xs',
        icon: 'h-9 w-9',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button';
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = 'Button';

export { Button, buttonVariants };

