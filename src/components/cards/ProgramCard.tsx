import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowUpRight, CalendarDays } from 'lucide-react';
import { ResponsiveImage } from '@/src/components/ui/ResponsiveImage';
import { getLocalizedText } from '@/src/utils/cmsHelpers';
import type { Language, Program } from '@/src/types/foundation';

export function ProgramCard({ program }: { program: Program }) {
  const { i18n, t } = useTranslation(['programs', 'common']);
  const lang = (i18n.language === 'rw' ? 'rw' : 'en') as Language;

  const title = getLocalizedText(program.title, lang);
  const summary = getLocalizedText(program.summary, lang);
  const schedule = getLocalizedText(program.schedule, lang);
  const statusLabel = t(`programs:programs.status.${program.approvalStatus}`);
  const categoryLabel = t(`programs:programs.categories.${program.category}`);

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-[#E6EDE8] bg-white transition-all duration-200 hover:-translate-y-1 hover:shadow-lg">
      <div className="aspect-[16/10] w-full overflow-hidden bg-[#E3EFE7]">
        <ResponsiveImage
          src={program.imageUrl}
          alt={getLocalizedText(program.imageCaption, lang) || title}
          fallbackTitle={title}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
      </div>
      <div className="flex flex-1 flex-col justify-between p-6">
        <div>
          <div className="mb-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] uppercase tracking-[0.08em]">
            <span className="font-semibold text-[#15803D]">{categoryLabel}</span>
            <span aria-hidden="true" className="text-[#9AA8A0]">·</span>
            <span className="text-[#5C6B63]">{statusLabel}</span>
          </div>
          <h3 className="mb-2 font-display text-lg font-semibold leading-snug text-[#0B100D] transition-colors group-hover:text-[#174B3A]">
            {title}
          </h3>
          <p className="mb-4 text-sm leading-relaxed text-[#4B5A52]">{summary}</p>
        </div>
        <div className="flex items-center justify-between gap-3 border-t border-[#EFF4F0] pt-4">
          <div className="inline-flex min-w-0 items-center gap-1.5 text-xs text-[#5C6B63]">
            <CalendarDays className="h-3.5 w-3.5 shrink-0 text-[#174B3A]" aria-hidden="true" />
            <span className="truncate">{schedule}</span>
          </div>
          <Link
            to={`/programs/${program.slug}`}
            aria-label={`${t('common:viewDetails')}: ${title}`}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#E3EFE7] text-[#174B3A] transition-colors group-hover:bg-[#3DDC84] group-hover:text-[#0B100D]"
          >
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}
