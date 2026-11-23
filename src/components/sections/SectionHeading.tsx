import { cn } from '@/src/lib/utils';

interface SectionHeadingProps {
  kicker?: string;
  title: string;
  subtitle?: string;
  align?: 'left' | 'center';
  tone?: 'light' | 'dark';
  className?: string;
}

export function SectionHeading({
  kicker,
  title,
  subtitle,
  align = 'left',
  tone = 'light',
  className,
}: SectionHeadingProps) {
  const isDark = tone === 'dark';

  return (
    <div
      className={cn(
        'max-w-3xl',
        align === 'center' && 'mx-auto text-center',
        className
      )}
    >
      {kicker && (
        <p
          className={cn(
            'text-xs font-bold uppercase tracking-[0.14em] mb-3',
            isDark ? 'text-[#F28C28]' : 'text-[#D97716]'
          )}
        >
          {kicker}
        </p>
      )}
      <h2
        className={cn(
          'font-display text-2xl sm:text-3xl lg:text-[2.375rem] font-extrabold leading-[1.15] tracking-tight text-balance',
          isDark ? 'text-white' : 'text-[#222C29]'
        )}
      >
        {title}
      </h2>
      {subtitle && (
        <p
          className={cn(
            'mt-3.5 text-base leading-relaxed',
            isDark ? 'text-white/85' : 'text-[#4D5B56]'
          )}
        >
          {subtitle}
        </p>
      )}
    </div>
  );
}
