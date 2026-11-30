import * as React from 'react';
import { cn } from '@/lib/utils';

export type TextareaProps = React.TextareaHTMLAttributes<HTMLTextAreaElement>;

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, ...props }, ref) => {
    return (
      <textarea
        className={cn(
          'flex min-h-[96px] w-full rounded-xl border border-[#E5EAF1] bg-[#F4F7FB] px-4 py-3 text-[13.5px] text-[#17283F] ring-offset-background placeholder:text-[#6B788B] focus-visible:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1766DF] focus-visible:border-[#1766DF] disabled:cursor-not-allowed disabled:opacity-50 transition-colors',
          className
        )}
        ref={ref}
        {...props}
      />
    );
  }
);
Textarea.displayName = 'Textarea';

export { Textarea };
