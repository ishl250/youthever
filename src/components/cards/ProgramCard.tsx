import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowRight, CalendarDays } from 'lucide-react';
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
    <article className="flex flex-col rounded-lg border border-[#D8E2DC] bg-white overflow-hidden transition-colors hover:border-[#174B3A]">
      <div className="aspect-[4/3] w-full overflow-hidden bg-[#DCE9E1]">
        <ResponsiveImage
          src={program.imageUrl}
          alt={getLocalizedText(program.imageCaption, lang) || title}
          fallbackTitle={title}
          loading="lazy"
          className="w-full h-full object-cover"
        />
      </div>
      <div className="flex-1 p-6 flex flex-col justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#4D5B56] mb-2">
            <span className="font-semibold text-[#174B3A]">{categoryLabel}</span>
            <span aria-hidden="true">·</span>
            <span>{statusLabel}</span>
          </div>
          <h3 className="font-display text-lg font-bold text-[#222C29] leading-snug mb-2">
            {title}
          </h3>
          <p className="text-sm text-[#4D5B56] leading-relaxed mb-4">{summary}</p>
        </div>
        <div className="pt-4 border-t border-[#EEF2EE] flex items-center justify-between gap-3">
          <div className="inline-flex items-center gap-1.5 text-xs text-[#4D5B56] min-w-0">
            <CalendarDays className="h-3.5 w-3.5 text-[#174B3A] shrink-0" aria-hidden="true" />
            <span className="truncate">{schedule}</span>
          </div>
          <Link
            to={`/programs/${program.slug}`}
            className="inline-flex items-center gap-1 text-sm font-semibold text-[#174B3A] hover:underline shrink-0"
          >
            <span>{t('common:viewDetails')}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}
