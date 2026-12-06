import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowUpRight, CalendarDays, MapPin } from 'lucide-react';
import { getLocalizedText } from '@/src/utils/cmsHelpers';
import { formatLocalizedDate } from '@/src/utils/format';
import type { Language, Opportunity } from '@/src/types/foundation';

export function OpportunityCard({ opportunity }: { opportunity: Opportunity }) {
  const { i18n, t } = useTranslation(['opportunities', 'common']);
  const lang = (i18n.language === 'rw' ? 'rw' : 'en') as Language;

  const title = getLocalizedText(opportunity.title, lang);
  const summary = getLocalizedText(opportunity.summary, lang);
  const categoryLabel = t(`opportunities:categories.${opportunity.category}`);

  return (
    <Link
      to={`/opportunities/${opportunity.slug}`}
      className="group flex flex-col justify-between rounded-2xl border border-[#E6EDE8] bg-white p-6 transition-all duration-200 hover:-translate-y-1 hover:border-[#174B3A] hover:shadow-lg sm:p-7"
    >
      <div>
        <div className="mb-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px]">
          <span className="rounded-full bg-[#E8F6ED] px-2.5 py-1 font-semibold uppercase tracking-[0.08em] text-[#15803D]">
            {categoryLabel}
          </span>
          <span className="font-medium text-[#174B3A]">{opportunity.organization}</span>
          <span aria-hidden="true" className="text-[#9AA8A0]">·</span>
          <span className="font-semibold text-[#0B100D]">
            {opportunity.status === 'open' ? t('common:statusOpen') : t('common:statusClosed')}
          </span>
        </div>
        <h3 className="mb-2 font-display text-lg font-semibold leading-snug text-[#0B100D] transition-colors group-hover:text-[#174B3A] sm:text-xl">
          {title}
        </h3>
        <p className="mb-5 text-sm leading-relaxed text-[#4B5A52]">{summary}</p>
      </div>

      <div className="flex items-center justify-between gap-4 border-t border-[#EFF4F0] pt-4 text-xs text-[#5C6B63]">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 text-[#174B3A]" aria-hidden="true" />
            {opportunity.location}
          </span>
          <span className="inline-flex items-center gap-1.5 tabular-nums">
            <CalendarDays className="h-3.5 w-3.5 text-[#15803D]" aria-hidden="true" />
            {formatLocalizedDate(opportunity.deadline, lang)}
          </span>
        </div>
        <span
          aria-hidden="true"
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#E3EFE7] text-[#174B3A] transition-colors duration-200 group-hover:bg-[#3DDC84] group-hover:text-[#0B100D]"
        >
          <ArrowUpRight className="h-4 w-4" />
        </span>
      </div>
    </Link>
  );
}
