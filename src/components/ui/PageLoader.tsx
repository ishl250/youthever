import { LoaderCircle } from 'lucide-react';
import { cn } from '@/src/lib/utils';

export function PageLoader({
  label = 'Loading',
  detail = 'Preparing your secure workspace',
  className,
  compact = false,
}: {
  label?: string;
  detail?: string;
  className?: string;
  compact?: boolean;
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      aria-label={label}
      className={cn(
        'flex w-full items-center justify-center bg-[#F6F8F5] px-4 py-10',
        compact ? 'min-h-[40vh]' : 'min-h-[70vh]',
        className
      )}
    >
      <div className="flex w-full max-w-sm flex-col items-center text-center">
        <div className="relative flex h-20 w-20 items-center justify-center rounded-2xl border border-[#DDE7E0] bg-white shadow-sm">
          <img
            src="/yetf-logo.svg"
            alt=""
            className="h-12 w-12 object-contain"
            aria-hidden="true"
          />
          <LoaderCircle
            className="absolute -right-2 -top-2 h-6 w-6 animate-spin text-[#15803D] motion-reduce:animate-none"
            aria-hidden="true"
          />
        </div>
        <p className="mt-5 font-display text-base font-extrabold text-[#174B3A]">{label}</p>
        <p className="mt-1 text-xs font-medium text-[#4B5A52]">{detail}</p>
        <div className="mt-4 h-1.5 w-40 overflow-hidden rounded-full bg-[#E3EFE7]">
          <div className="h-full w-1/2 animate-pulse rounded-full bg-[#174B3A] motion-reduce:animate-none" />
        </div>
      </div>
    </div>
  );
}
