import { Link, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { PageHero } from '@/src/components/sections/PageHero';
import { ProgramCard } from '@/src/components/cards/ProgramCard';
import { CTASection } from '@/src/components/sections/CTASection';
import { Button } from '@/src/components/ui/button';
import { usePublicBootstrap } from '@/src/hooks/useFoundationData';
import { useDocumentMeta } from '@/src/hooks/useDocumentMeta';
import { filterApprovedPublicPrograms } from '@/src/utils/cmsHelpers';
import type { PillarId } from '@/src/types/foundation';

const VALID_PILLARS: PillarId[] = [
  'youth-database',
  'youth-development',
  'leadership',
  'investment',
  'achievements',
];

const PILLAR_HERO_IMAGES: Record<PillarId, string> = {
  'youth-database': '/src/assets/images/youth_tech_innovation_1795455207660.jpg',
  'youth-development': '/src/assets/images/hero_rwandan_youth_library_1795455207752.jpg',
  leadership: '/src/assets/images/leadership_workshop_rwanda_1795455207600.jpg',
  investment: '/src/assets/images/youth_entrepreneurs_rwanda_1795455207513.jpg',
  achievements: '/src/assets/images/community_impact_rwanda_1795455207207.jpg',
};

export function PillarDetailPage({ forcedPillarId }: { forcedPillarId?: PillarId }) {
  const params = useParams();
  const pillarId = (forcedPillarId || params.pillarId || 'youth-database') as PillarId;
  const safePillarId = VALID_PILLARS.includes(pillarId) ? pillarId : 'youth-database';

  const { t } = useTranslation(['programs', 'navigation', 'home', 'common']);
  const { data } = usePublicBootstrap();

  const title = t(`programs:whatWeDo.pillars.${safePillarId}.title`);
  const summary = t(`programs:whatWeDo.pillars.${safePillarId}.summary`);

  useDocumentMeta({ title, description: summary });

  const challenges = t(`programs:whatWeDo.pillars.${safePillarId}.challenges`, {
    returnObjects: true,
  }) as string[];
  const activities = t(`programs:whatWeDo.pillars.${safePillarId}.activities`, {
    returnObjects: true,
  }) as string[];
  const outcomes = t(`programs:whatWeDo.pillars.${safePillarId}.outcomes`, {
    returnObjects: true,
  }) as string[];

  const relatedPrograms = filterApprovedPublicPrograms(data?.programs || [], 'all').filter(
    (p) => p.pillarId === safePillarId
  );

  return (
    <div>
      <PageHero
        kicker={t('programs:whatWeDo.kicker')}
        title={title}
        subtitle={summary}
        backgroundImage={PILLAR_HERO_IMAGES[safePillarId]}
        breadcrumbs={[
          { label: t('navigation:whatWeDo'), to: '/what-we-do' },
          { label: title },
        ]}
      />

      <section className="py-16 lg:py-20 bg-[#F6F8F5]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="rounded-2xl border border-[#DDE7E0] bg-white p-8">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#15803D] mb-2">
                01
              </p>
              <h2 className="font-display text-2xl font-extrabold text-[#174B3A] mb-3">
                {t('programs:whatWeDo.purposeLabel')}
              </h2>
              <p className="text-base text-[#0B100D] leading-relaxed">
                {t(`programs:whatWeDo.pillars.${safePillarId}.purpose`)}
              </p>
            </div>
            <div className="rounded-2xl border border-[#DDE7E0] bg-white p-8">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#15803D] mb-2">
                02
              </p>
              <h2 className="font-display text-2xl font-extrabold text-[#174B3A] mb-3">
                {t('programs:whatWeDo.approachLabel')}
              </h2>
              <p className="text-base text-[#0B100D] leading-relaxed">
                {t(`programs:whatWeDo.pillars.${safePillarId}.approach`)}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="rounded-2xl border border-[#DDE7E0] bg-white p-7">
              <h3 className="font-display text-lg font-extrabold text-[#0B100D] mb-4">
                {t('programs:whatWeDo.challengesLabel')}
              </h3>
              <ul className="space-y-3">
                {challenges.map((item, idx) => (
                  <li key={idx} className="text-sm text-[#4B5A52] leading-relaxed flex items-start gap-2.5">
                    <span className="font-display text-xs font-extrabold text-[#15803D] mt-0.5 tabular-nums">
                      0{idx + 1}
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-[#DDE7E0] bg-white p-7">
              <h3 className="font-display text-lg font-extrabold text-[#0B100D] mb-4">
                {t('programs:whatWeDo.activitiesLabel')}
              </h3>
              <ul className="space-y-3">
                {activities.map((item, idx) => (
                  <li key={idx} className="text-sm text-[#4B5A52] leading-relaxed flex items-start gap-2.5">
                    <CheckCircle2 className="h-4 w-4 text-[#174B3A] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-[#DDE7E0] bg-white p-7">
              <h3 className="font-display text-lg font-extrabold text-[#0B100D] mb-4">
                {t('programs:whatWeDo.outcomesLabel')}
              </h3>
              <ul className="space-y-3">
                {outcomes.map((item, idx) => (
                  <li key={idx} className="text-sm text-[#4B5A52] leading-relaxed flex items-start gap-2.5">
                    <CheckCircle2 className="h-4 w-4 text-[#15803D] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="rounded-2xl bg-[#174B3A] text-white p-8 sm:p-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#16A34A] mb-2">
                {t('programs:whatWeDo.participationLabel')}
              </p>
              <p className="text-base sm:text-lg text-white/90 max-w-2xl leading-relaxed">
                {t(`programs:whatWeDo.pillars.${safePillarId}.participation`)}
              </p>
            </div>
            <Button asChild variant="accent" size="lg" className="shrink-0 rounded-lg">
              <Link to="/get-involved">
                <span>{t('programs:whatWeDo.joinPillar')}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Button>
          </div>

          {relatedPrograms.length > 0 && (
            <div className="pt-6">
              <h2 className="font-display text-2xl font-extrabold text-[#0B100D] mb-6">
                {t('programs:whatWeDo.relatedPrograms')}
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {relatedPrograms.map((p) => (
                  <ProgramCard key={p.id} program={p} />
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      <CTASection
        kicker={t('home:membershipCta.kicker')}
        title={t('home:membershipCta.title')}
        description={t('home:membershipCta.description')}
        primaryLabel={t('home:membershipCta.primaryBtn')}
        primaryTo="/member?mode=register"
        secondaryLabel={t('navigation:whatWeDo')}
        secondaryTo="/what-we-do"
      />
    </div>
  );
}
