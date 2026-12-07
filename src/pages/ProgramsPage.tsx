import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { PageHero } from '@/src/components/sections/PageHero';
import { ProgramCard } from '@/src/components/cards/ProgramCard';
import { CTASection } from '@/src/components/sections/CTASection';
import { usePublicBootstrap } from '@/src/hooks/useFoundationData';
import { useDocumentMeta } from '@/src/hooks/useDocumentMeta';
import { filterApprovedPublicPrograms } from '@/src/utils/cmsHelpers';
import { cn } from '@/src/lib/utils';
import type { ProgramCategory } from '@/src/types/foundation';

const CATEGORIES: Array<ProgramCategory | 'all'> = [
  'all',
  'leadership-academy',
  'youth-mentorship',
  'wellness',
  'financial-literacy',
  'innovation-entrepreneurship',
  'bootcamps',
  'community-engagement',
];

export function ProgramsPage() {
  const { t } = useTranslation(['programs', 'navigation', 'common', 'home']);
  const [selectedCategory, setSelectedCategory] = useState<ProgramCategory | 'all'>('all');
  const { data, isLoading } = usePublicBootstrap();

  useDocumentMeta({
    title: t('navigation:programs'),
    description: t('programs:programs.subtitle'),
  });

  const filtered = filterApprovedPublicPrograms(data?.programs || [], selectedCategory);

  return (
    <div>
      <PageHero
        kicker={t('programs:programs.kicker')}
        title={t('programs:programs.title')}
        subtitle={t('programs:programs.subtitle')}
        breadcrumbs={[{ label: t('navigation:programs') }]}
      />

      <section className="py-12 lg:py-16 bg-[#F6F8F5]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Category Segmented Filter */}
          <div
            role="group"
            aria-label={t('programs:programs.filterLabel')}
            className="flex flex-wrap items-center gap-2 mb-10"
          >
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                aria-pressed={selectedCategory === cat}
                className={cn(
                  'px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md border transition-colors cursor-pointer whitespace-nowrap',
                  selectedCategory === cat
                    ? 'bg-[#174B3A] text-white border-[#174B3A]'
                    : 'bg-white text-[#4B5A52] border-[#DDE7E0] hover:border-[#174B3A] hover:text-[#174B3A]'
                )}
              >
                {t(`programs:programs.categories.${cat}`)}
              </button>
            ))}
          </div>

          {isLoading ? (
            <p className="text-sm text-[#4B5A52]">{t('common:loading')}</p>
          ) : filtered.length === 0 ? (
            <div className="rounded-lg border border-[#DDE7E0] bg-white p-10 text-center">
              <p className="text-sm text-[#4B5A52] mb-4">{t('common:noResults')}</p>
              <button
                type="button"
                onClick={() => setSelectedCategory('all')}
                className="text-sm font-semibold text-[#174B3A] hover:underline cursor-pointer"
              >
                {t('common:clearFilters')}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((program) => (
                <ProgramCard key={program.id} program={program} />
              ))}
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
      />
    </div>
  );
}
