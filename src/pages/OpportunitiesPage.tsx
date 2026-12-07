import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowRight, Search } from 'lucide-react';
import { PageHero } from '@/src/components/sections/PageHero';
import { OpportunityCard } from '@/src/components/cards/OpportunityCard';
import { CTASection } from '@/src/components/sections/CTASection';
import { Button } from '@/src/components/ui/button';
import { Input } from '@/src/components/ui/input';
import { usePublicBootstrap } from '@/src/hooks/useFoundationData';
import { useDocumentMeta } from '@/src/hooks/useDocumentMeta';
import { filterOpportunities } from '@/src/utils/cmsHelpers';
import { cn } from '@/src/lib/utils';
import type { Language, OpportunityCategory } from '@/src/types/foundation';

const CATEGORIES: Array<OpportunityCategory | 'all'> = [
  'all',
  'employment',
  'internship',
  'scholarship',
  'mentorship',
  'entrepreneurship',
  'training',
];

const STATUS_FILTERS: Array<'all' | 'open' | 'closed'> = ['all', 'open', 'closed'];

const HERO_TECH_IMG = '/src/assets/images/youth_tech_innovation_1795455207660.jpg';

export function OpportunitiesPage() {
  const { t, i18n } = useTranslation(['opportunities', 'navigation', 'home', 'common']);
  const lang = (i18n.language === 'rw' ? 'rw' : 'en') as Language;
  const [category, setCategory] = useState<OpportunityCategory | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'open' | 'closed'>('all');
  const [query, setQuery] = useState('');
  const { data, isLoading } = usePublicBootstrap();

  useDocumentMeta({
    title: t('navigation:opportunities'),
    description: t('opportunities:subtitle'),
  });

  const filtered = filterOpportunities(data?.opportunities || [], {
    category,
    statusFilter,
    query,
    language: lang,
  });

  return (
    <div>
      <PageHero
        kicker={t('opportunities:kicker')}
        title={t('opportunities:title')}
        subtitle={t('opportunities:subtitle')}
        backgroundImage={HERO_TECH_IMG}
        breadcrumbs={[{ label: t('navigation:opportunities') }]}
      />

      <section className="py-12 lg:py-16 bg-[#F6F8F5]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
          {/* Editorial Filter Bar */}
          <div className="rounded-2xl border border-[#DDE7E0] bg-white p-5 sm:p-6 space-y-5">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="relative w-full lg:w-96">
                <Search
                  className="h-4 w-4 text-[#4B5A52] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <Input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={t('opportunities:searchPlaceholder')}
                  aria-label={t('common:search')}
                  className="pl-10"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="inline-flex rounded-lg border border-[#DDE7E0] bg-[#F6F8F5] p-1">
                  {STATUS_FILTERS.map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setStatusFilter(st)}
                      aria-pressed={statusFilter === st}
                      className={cn(
                        'px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap',
                        statusFilter === st
                          ? 'bg-[#174B3A] text-white'
                          : 'text-[#4B5A52] hover:text-[#174B3A]'
                      )}
                    >
                      {t(`opportunities:statusFilter.${st}`)}
                    </button>
                  ))}
                </div>
                <span className="text-xs font-semibold text-[#4B5A52] tabular-nums">
                  {t('opportunities:resultsCount', { count: filtered.length })}
                </span>
              </div>
            </div>

            <div
              className="flex flex-wrap items-center gap-2 pt-4 border-t border-[#EFF4F0]"
              role="group"
              aria-label={t('opportunities:kicker')}
            >
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  aria-pressed={category === cat}
                  className={cn(
                    'px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap',
                    category === cat
                      ? 'bg-[#174B3A] text-white border-[#174B3A]'
                      : 'bg-[#F6F8F5] text-[#4B5A52] border-[#DDE7E0] hover:border-[#174B3A] hover:text-[#174B3A]'
                  )}
                >
                  {t(`opportunities:categories.${cat}`)}
                </button>
              ))}
            </div>
          </div>

          {isLoading ? (
            <p className="text-sm text-[#4B5A52]">{t('common:loading')}</p>
          ) : filtered.length === 0 ? (
            <div className="rounded-2xl border border-[#DDE7E0] bg-white p-10 text-center">
              <p className="text-sm text-[#4B5A52] mb-3">{t('common:noResults')}</p>
              <button
                type="button"
                onClick={() => {
                  setCategory('all');
                  setStatusFilter('all');
                  setQuery('');
                }}
                className="text-sm font-bold text-[#174B3A] hover:underline cursor-pointer"
              >
                {t('common:clearFilters')}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filtered.map((opp) => (
                <OpportunityCard key={opp.id} opportunity={opp} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Deep Forest-Green Application Guidance Callout */}
      <section className="py-16 bg-[#174B3A] text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="max-w-2xl space-y-3">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#16A34A]">
              {t('opportunities:guidance.kicker')}
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-white leading-tight">
              {t('opportunities:guidance.title')}
            </h2>
            <p className="text-sm sm:text-base text-white/85 leading-relaxed">
              {t('opportunities:guidance.description')}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Button asChild variant="accent" size="lg" className="rounded-lg">
              <Link to="/member">
                <span>{t('opportunities:guidance.primaryCta')}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Button>
            <Button
              asChild
              variant="outline"
              size="lg"
              className="rounded-lg border-white/60 text-white hover:bg-white/15 hover:text-white"
            >
              <Link to="/get-involved?track=member">
                {t('opportunities:guidance.secondaryCta')}
              </Link>
            </Button>
          </div>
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
