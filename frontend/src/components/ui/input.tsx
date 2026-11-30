import * as React from 'react';
import { cn } from '@/lib/utils';

export type InputProps = React.InputHTMLAttributes<HTMLInputElement>;

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          'flex h-11 w-full rounded-[10px] border border-[#E5EAF1] bg-white px-3.5 py-2 text-[13px] text-[#17283F] ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-[#6B788B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1766DF] focus-visible:border-[#1766DF] disabled:cursor-not-allowed disabled:bg-[#F4F7FB] disabled:opacity-75 transition-colors',
          className
        )}
        ref={ref}
        {...props}
      />
    );
  }
);
Input.displayName = 'Input';

export { Input };
