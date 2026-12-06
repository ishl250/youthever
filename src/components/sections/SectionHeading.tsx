import { cn } from '@/src/lib/utils';

interface SectionHeadingProps {
  kicker?: string;
  title: string;
  highlight?: string;
  subtitle?: string;
  align?: 'left' | 'center';
  tone?: 'light' | 'dark';
  className?: string;
}

export function SectionHeading({
  kicker,
  title,
  highlight,
  subtitle,
  align = 'left',
  tone = 'light',
  className,
}: SectionHeadingProps) {
  const isDark = tone === 'dark';

  const highlightIndex = highlight ? title.toLowerCase().indexOf(highlight.toLowerCase()) : -1;
  const titleNode =
    highlight && highlightIndex >= 0 ? (
      <>
        {title.slice(0, highlightIndex)}
        <span className={isDark ? 'text-[#86EFAC]' : 'text-[#16A34A]'}>
          {title.slice(highlightIndex, highlightIndex + highlight.length)}
        </span>
        {title.slice(highlightIndex + highlight.length)}
      </>
    ) : (
      title
    );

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
            'mb-4 inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.12em]',
            isDark
              ? 'bg-white/10 text-[#86EFAC] ring-1 ring-white/15'
              : 'bg-[#E8F6ED] text-[#15803D]'
          )}
        >
          <span
            aria-hidden="true"
            className={cn('h-1.5 w-1.5 rounded-full', isDark ? 'bg-[#86EFAC]' : 'bg-[#2BC46F]')}
          />
          {kicker}
        </p>
      )}
      <h2
        className={cn(
          'font-display text-2xl font-bold leading-[1.15] text-balance sm:text-3xl lg:text-4xl',
          isDark ? 'text-white' : 'text-[#0B100D]'
        )}
      >
        {titleNode}
      </h2>
      {subtitle && (
        <p
          className={cn(
            'mt-4 text-sm leading-relaxed sm:text-base',
            isDark ? 'text-white/80' : 'text-[#4B5A52]'
          )}
        >
          {subtitle}
        </p>
      )}
    </div>
  );
}
