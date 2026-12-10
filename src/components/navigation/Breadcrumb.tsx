import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ChevronRight } from 'lucide-react';
import { cn } from '@/src/lib/utils';

export interface BreadcrumbItem {
  label: string;
  to?: string;
}

export function Breadcrumb({
  items,
  tone = 'light',
}: {
  items: BreadcrumbItem[];
  tone?: 'light' | 'dark';
}) {
  const { t } = useTranslation('navigation');
  const isDark = tone === 'dark';

  return (
    <nav aria-label={t('breadcrumbLabel')} className="mb-4">
      <ol
        className={cn(
          'flex flex-wrap items-center gap-1.5 text-xs',
          isDark ? 'text-white/75' : 'text-[#4B5A52]'
        )}
      >
        <li>
          <Link
            to="/"
            className={cn(
              'font-medium transition-colors',
              isDark ? 'hover:text-white' : 'hover:text-[#174B3A]'
            )}
          >
            {t('breadcrumbHome')}
          </Link>
        </li>
        {items.map((item, idx) => (
          <li key={`${item.label}-${idx}`} className="inline-flex items-center gap-1.5">
            <ChevronRight
              className={cn('h-3.5 w-3.5', isDark ? 'text-white/50' : 'text-[#5C6B63]')}
              aria-hidden="true"
            />
            {item.to ? (
              <Link
                to={item.to}
                className={cn(
                  'font-medium transition-colors',
                  isDark ? 'hover:text-white' : 'hover:text-[#174B3A]'
                )}
              >
                {item.label}
              </Link>
            ) : (
              <span
                className={cn('font-semibold', isDark ? 'text-white' : 'text-[#0B100D]')}
                aria-current="page"
              >
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
