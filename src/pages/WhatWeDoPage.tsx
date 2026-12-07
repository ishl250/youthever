import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowRight } from 'lucide-react';
import { PageHero } from '@/src/components/sections/PageHero';
import { SectionHeading } from '@/src/components/sections/SectionHeading';
import { PillarCard } from '@/src/components/cards/PillarCard';
import { CTASection } from '@/src/components/sections/CTASection';
import { Button } from '@/src/components/ui/button';
import { useDocumentMeta } from '@/src/hooks/useDocumentMeta';
import type { PillarId } from '@/src/types/foundation';

const PILLARS: PillarId[] = [
  'youth-database',
  'youth-development',
  'leadership',
  'investment',
  'achievements',
];

const HERO_WORKSHOP_IMG = '/src/assets/images/leadership_workshop_rwanda_1795455207600.jpg';

export function WhatWeDoPage() {
  const { t } = useTranslation(['programs', 'navigation', 'home']);

  useDocumentMeta({
    title: t('navigation:whatWeDo'),
    description: t('programs:whatWeDo.subtitle'),
  });

  const progressionSteps = t('programs:whatWeDo.progression.steps', {
    returnObjects: true,
  }) as Array<{
    number: string;
    title: string;
    description: string;
  }>;

  return (
    <div>
      <PageHero
        kicker={t('programs:whatWeDo.kicker')}
        title={t('programs:whatWeDo.title')}
        subtitle={t('programs:whatWeDo.subtitle')}
        backgroundImage={HERO_WORKSHOP_IMG}
        breadcrumbs={[{ label: t('navigation:whatWeDo') }]}
      />

      {/* Five Strategic Pillars 3 + 2 Photo Showcase */}
      <section className="py-16 lg:py-24 bg-[#F6F8F5]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-6">
            {PILLARS.map((pillarId, idx) => (
              <PillarCard
                key={pillarId}
                pillarId={pillarId}
                index={idx}
                title={t(`programs:whatWeDo.pillars.${pillarId}.title`)}
                summary={t(`programs:whatWeDo.pillars.${pillarId}.summary`)}
                className={idx < 3 ? 'lg:col-span-2' : 'lg:col-span-3'}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Deep Forest-Green Sequential Youth Methodology */}
      <section className="bg-[#174B3A] text-white py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-7">
              <SectionHeading
                tone="dark"
                kicker={t('programs:whatWeDo.progression.kicker')}
                title={t('programs:whatWeDo.progression.title')}
                subtitle={t('programs:whatWeDo.progression.subtitle')}
              />
            </div>
            <div className="lg:col-span-5 flex flex-wrap lg:justify-end gap-3">
              <Button asChild variant="accent" size="lg" className="rounded-lg">
                <Link to="/programs">
                  <span>{t('programs:whatWeDo.progression.primaryCta')}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>
              <Button
                asChild
                variant="outline"
                size="lg"
                className="rounded-lg border-white/60 text-white hover:bg-white/15 hover:text-white"
              >
                <Link to="/member?mode=register">{t('programs:whatWeDo.progression.secondaryCta')}</Link>
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {progressionSteps.map((step) => (
              <div
                key={step.number}
                className="rounded-2xl border border-white/15 bg-white/5 p-7 flex flex-col justify-between"
              >
                <div>
                  <span className="font-display text-xs font-extrabold tracking-[0.16em] text-[#16A34A] tabular-nums">
                    {step.number}
                  </span>
                  <h3 className="mt-2 font-display text-xl font-extrabold text-white">
                    {step.title}
                  </h3>
                  <p className="mt-3 text-sm text-white/85 leading-relaxed">
                    {step.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <CTASection
        kicker={t('home:membershipCta.kicker')}
        title={t('home:membershipCta.title')}
        description={t('home:membershipCta.description')}
        primaryLabel={t('home:membershipCta.primaryBtn')}
        primaryTo="/member?mode=register"
        secondaryLabel={t('navigation:programs')}
        secondaryTo="/programs"
      />
    </div>
  );
}
