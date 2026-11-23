import * as React from 'react';
import { cn } from '@/src/lib/utils';

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, type, ...props }, ref) => (
    <input
      type={type}
      className={cn(
        'flex h-11 w-full rounded-xl border border-[#D8E2DC] bg-[#F7F8F4]/70 px-4 py-2 text-sm text-[#222C29] placeholder:text-[#6B7A74] transition-colors hover:bg-white focus:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#174B3A] aria-[invalid=true]:border-red-600 aria-[invalid=true]:focus-visible:ring-red-600 disabled:cursor-not-allowed disabled:opacity-50',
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
      'flex min-h-[112px] w-full rounded-xl border border-[#D8E2DC] bg-[#F7F8F4]/70 px-4 py-3 text-sm text-[#222C29] placeholder:text-[#6B7A74] transition-colors hover:bg-white focus:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#174B3A] aria-[invalid=true]:border-red-600 aria-[invalid=true]:focus-visible:ring-red-600 disabled:cursor-not-allowed disabled:opacity-50',
      className
    )}
    ref={ref}
    {...props}
  />
));
Textarea.displayName = 'Textarea';

