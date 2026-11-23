import { Link, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, CalendarDays, CheckCircle2, MapPin, ShieldCheck } from 'lucide-react';
import { PageHero } from '@/src/components/sections/PageHero';
import { Button } from '@/src/components/ui/button';
import { ResponsiveImage } from '@/src/components/ui/ResponsiveImage';
import { usePublicBootstrap } from '@/src/hooks/useFoundationData';
import { useDocumentMeta } from '@/src/hooks/useDocumentMeta';
import { filterApprovedPublicPrograms, getLocalizedText } from '@/src/utils/cmsHelpers';
import type { Language } from '@/src/types/foundation';

export function ProgramDetailPage() {
  const { slug } = useParams();
  const { t, i18n } = useTranslation(['programs', 'navigation', 'common']);
  const lang = (i18n.language === 'rw' ? 'rw' : 'en') as Language;
  const { data } = usePublicBootstrap();

  const approved = filterApprovedPublicPrograms(data?.programs || [], 'all');
  const program = approved.find((p) => p.slug === slug);

  const title = program ? getLocalizedText(program.title, lang) : t('navigation:programs');
  const summary = program ? getLocalizedText(program.summary, lang) : '';

  useDocumentMeta({ title, description: summary });

  if (!program) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <p className="text-base text-[#4D5B56] mb-6">{t('common:noResults')}</p>
        <Button asChild variant="outline">
          <Link to="/programs">{t('programs:programs.detail.backToPrograms')}</Link>
        </Button>
      </div>
    );
  }

  const objectives = program.objectives?.[lang]?.length
    ? program.objectives[lang]
    : program.objectives?.en || [];

  return (
    <div>
      <PageHero
        kicker={t(`programs:programs.categories.${program.category}`)}
        title={title}
        subtitle={summary}
        breadcrumbs={[
          { label: t('navigation:programs'), to: '/programs' },
          { label: title },
        ]}
      />

      <section className="py-12 lg:py-16 bg-[#F7F8F4]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-8 space-y-8">
              <div className="aspect-[16/9] rounded-lg overflow-hidden border border-[#D8E2DC] bg-[#DCE9E1]">
                <ResponsiveImage
                  src={program.imageUrl}
                  alt={getLocalizedText(program.imageCaption, lang) || title}
                  fallbackTitle={title}
                  className="w-full h-full object-cover"
                />
              </div>
              <p className="text-xs text-[#4D5B56] italic -mt-5">
                {getLocalizedText(program.imageCaption, lang)}
              </p>

              <div className="rounded-lg border border-[#D8E2DC] bg-white p-7 space-y-4">
                <p className="text-base text-[#222C29] leading-relaxed whitespace-pre-line">
                  {getLocalizedText(program.description, lang)}
                </p>

                <div className="pt-5 border-t border-[#EEF2EE]">
                  <h2 className="font-display text-xl font-bold text-[#222C29] mb-4">
                    {t('programs:programs.detail.objectives')}
                  </h2>
                  <ul className="space-y-3">
                    {objectives.map((obj, idx) => (
                      <li key={idx} className="flex items-start gap-2.5 text-sm text-[#4D5B56]">
                        <CheckCircle2 className="h-4 w-4 text-[#174B3A] shrink-0 mt-0.5" aria-hidden="true" />
                        <span>{obj}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <Link
                to="/programs"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#174B3A] hover:underline"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>{t('programs:programs.detail.backToPrograms')}</span>
              </Link>
            </div>

            <aside className="lg:col-span-4 space-y-6">
              <div className="rounded-lg border border-[#D8E2DC] bg-white p-6 space-y-5">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#174B3A]">
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  <span>{t(`programs:programs.status.${program.approvalStatus}`)}</span>
                </div>

                <div className="space-y-4 text-sm">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#4D5B56] mb-1">
                      {t('programs:programs.detail.eligibility')}
                    </p>
                    <p className="text-[#222C29] leading-relaxed">
                      {getLocalizedText(program.eligibility, lang)}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#4D5B56] mb-1">
                      {t('programs:programs.detail.schedule')}
                    </p>
                    <p className="text-[#222C29] inline-flex items-start gap-1.5">
                      <CalendarDays className="h-4 w-4 text-[#174B3A] shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{getLocalizedText(program.schedule, lang)}</span>
                    </p>
                  </div>

                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#4D5B56] mb-1">
                      {t('programs:programs.detail.location')}
                    </p>
                    <p className="text-[#222C29] inline-flex items-start gap-1.5">
                      <MapPin className="h-4 w-4 text-[#F28C28] shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{program.location}</span>
                    </p>
                  </div>
                </div>

                <Button asChild size="lg" className="w-full">
                  <Link to="/get-involved">{t('programs:programs.detail.registerCta')}</Link>
                </Button>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </div>
  );
}
