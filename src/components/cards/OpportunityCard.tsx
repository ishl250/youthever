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
      className="group flex flex-col justify-between rounded-2xl border border-[#D8E2DC] bg-white p-6 transition-colors duration-200 hover:border-[#174B3A]"
    >
      <div>
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#4D5B56] mb-2.5">
          <span className="font-bold uppercase tracking-wider text-[#D97716]">{categoryLabel}</span>
          <span aria-hidden="true">·</span>
          <span className="font-medium text-[#174B3A]">{opportunity.organization}</span>
          <span aria-hidden="true">·</span>
          <span className="font-semibold text-[#222C29]">
            {opportunity.status === 'open' ? t('common:statusOpen') : t('common:statusClosed')}
          </span>
        </div>
        <h3 className="font-display text-lg sm:text-xl font-extrabold text-[#222C29] leading-snug mb-2 group-hover:text-[#174B3A] transition-colors">
          {title}
        </h3>
        <p className="text-sm text-[#4D5B56] leading-relaxed mb-5">{summary}</p>
      </div>

      <div className="pt-4 border-t border-[#EEF2EE] flex items-center justify-between gap-4 text-xs text-[#4D5B56]">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 text-[#174B3A]" aria-hidden="true" />
            {opportunity.location}
          </span>
          <span className="inline-flex items-center gap-1.5 tabular-nums">
            <CalendarDays className="h-3.5 w-3.5 text-[#D97716]" aria-hidden="true" />
            {formatLocalizedDate(opportunity.deadline, lang)}
          </span>
        </div>
        <span
          aria-hidden="true"
          className="h-10 w-10 rounded-full bg-[#174B3A] text-white flex items-center justify-center shrink-0 transition-colors duration-200 group-hover:bg-[#F28C28] group-hover:text-[#222C29]"
        >
          <ArrowUpRight className="h-4 w-4" />
        </span>
      </div>
    </Link>
  );
}
