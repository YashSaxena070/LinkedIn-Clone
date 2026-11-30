import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[9px] text-[13px] font-semibold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1766DF] focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        default: 'bg-[#1766DF] text-white hover:bg-[#1254B8]',
        soft: 'bg-[#EBF2FF] text-[#1766DF] hover:bg-[#DCE8FC]',
        destructive: 'bg-[#FBE5E2] text-[#B8443D] hover:bg-[#F6D3CE]',
        'destructive-solid': 'bg-[#CC1016] text-white hover:bg-[#A60D12]',
        outline:
          'border border-[#1766DF] bg-white text-[#1766DF] hover:bg-[#EBF2FF]',
        'outline-neutral':
          'border border-[#E5EAF1] bg-white text-[#17283F] hover:bg-[#F4F7FB]',
        secondary: 'bg-[#F4F7FB] text-[#17283F] hover:bg-[#EBF2FF] hover:text-[#1766DF]',
        ghost: 'text-[#6B788B] hover:bg-[#F4F7FB] hover:text-[#17283F]',
        link: 'text-[#1766DF] underline-offset-4 hover:underline',
      },
      size: {
        default: 'h-10 px-4 py-2',
        sm: 'h-[38px] rounded-[9px] px-3.5 text-[13px]',
        lg: 'h-[52px] rounded-[10px] px-6 text-[14px]',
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
