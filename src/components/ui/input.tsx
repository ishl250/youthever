import * as React from 'react';
import { cn } from '@/src/lib/utils';

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, type, ...props }, ref) => (
    <input
      type={type}
      className={cn(
        'flex h-11 min-w-0 w-full rounded-xl border border-[#DDE7E0] bg-[#F6F8F5]/70 px-4 py-2 text-sm text-[#0B100D] placeholder:text-[#5C6B63] transition-colors hover:bg-white focus:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#174B3A] aria-[invalid=true]:border-red-600 aria-[invalid=true]:focus-visible:ring-red-600 disabled:cursor-not-allowed disabled:opacity-50',
        className
      )}
      ref={ref}
      {...props}
    />
  )
);
Input.displayName = 'Input';

export const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => (
  <textarea
    className={cn(
      'flex min-h-[112px] min-w-0 w-full rounded-xl border border-[#DDE7E0] bg-[#F6F8F5]/70 px-4 py-3 text-sm text-[#0B100D] placeholder:text-[#5C6B63] transition-colors hover:bg-white focus:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#174B3A] aria-[invalid=true]:border-red-600 aria-[invalid=true]:focus-visible:ring-red-600 disabled:cursor-not-allowed disabled:opacity-50',
      className
    )}
    ref={ref}
    {...props}
  />
));
Textarea.displayName = 'Textarea';

