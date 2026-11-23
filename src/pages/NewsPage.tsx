import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowRight, Search } from 'lucide-react';
import { PageHero } from '@/src/components/sections/PageHero';
import { NewsCard } from '@/src/components/cards/NewsCard';
import { ResponsiveImage } from '@/src/components/ui/ResponsiveImage';
import { Input } from '@/src/components/ui/input';
import { usePublicBootstrap } from '@/src/hooks/useFoundationData';
import { useDocumentMeta } from '@/src/hooks/useDocumentMeta';
import { filterNewsArticles, getLocalizedText } from '@/src/utils/cmsHelpers';
import { formatLocalizedDate } from '@/src/utils/format';
import { cn } from '@/src/lib/utils';
import type { Language, NewsCategory } from '@/src/types/foundation';

const CATEGORIES: Array<NewsCategory | 'all'> = [
  'all',
  'announcement',
  'program-update',
  'community',
  'leadership',
  'opportunity-alert',
];

export function NewsPage() {
  const { t, i18n } = useTranslation(['news', 'navigation', 'common']);
  const lang = (i18n.language === 'rw' ? 'rw' : 'en') as Language;
  const [category, setCategory] = useState<NewsCategory | 'all'>('all');
  const [query, setQuery] = useState('');
  const { data, isLoading } = usePublicBootstrap();

  useDocumentMeta({
    title: t('navigation:news'),
    description: t('news:subtitle'),
  });

  const articles = filterNewsArticles(data?.news || [], {
    category,
    query,
    language: lang,
  });

  const featured = articles.find((a) => a.featured) || articles[0];
  const rest = featured ? articles.filter((a) => a.id !== featured.id) : articles;

  return (
    <div>
      <PageHero
        kicker={t('news:kicker')}
        title={t('news:title')}
        subtitle={t('news:subtitle')}
        breadcrumbs={[{ label: t('navigation:news') }]}
      />

      <section className="py-12 lg:py-16 bg-[#F7F8F4]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2" role="group" aria-label={t('news:kicker')}>
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  aria-pressed={category === cat}
                  className={cn(
                    'px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md border transition-colors cursor-pointer whitespace-nowrap',
                    category === cat
                      ? 'bg-[#174B3A] text-white border-[#174B3A]'
                      : 'bg-white text-[#4D5B56] border-[#D8E2DC] hover:border-[#174B3A] hover:text-[#174B3A]'
                  )}
                >
                  {t(`news:categories.${cat}`)}
                </button>
              ))}
            </div>

            <div className="relative w-full lg:w-72 shrink-0">
              <Search
                className="h-4 w-4 text-[#4D5B56] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <Input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t('news:searchPlaceholder')}
                aria-label={t('common:search')}
                className="pl-10"
              />
            </div>
          </div>

          {isLoading ? (
            <p className="text-sm text-[#4D5B56]">{t('common:loading')}</p>
          ) : articles.length === 0 ? (
            <div className="rounded-lg border border-[#D8E2DC] bg-white p-10 text-center">
              <p className="text-sm text-[#4D5B56]">{t('common:noResults')}</p>
            </div>
          ) : (
            <>
              {featured && (
                <article className="grid grid-cols-1 lg:grid-cols-12 rounded-lg border border-[#D8E2DC] bg-white overflow-hidden">
                  <div className="lg:col-span-6 aspect-[16/10] lg:aspect-auto bg-[#DCE9E1]">
                    <ResponsiveImage
                      src={featured.imageUrl}
                      alt={getLocalizedText(featured.imageCaption, lang)}
                      fallbackTitle={getLocalizedText(featured.title, lang)}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="lg:col-span-6 p-7 sm:p-10 flex flex-col justify-between">
                    <div>
                      <div className="flex flex-wrap items-center gap-x-2 text-xs text-[#4D5B56] mb-3">
                        <span className="font-semibold text-[#F28C28]">{t('news:featuredLabel')}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold text-[#174B3A]">
                          {t(`news:categories.${featured.category}`)}
                        </span>
                        <span aria-hidden="true">·</span>
                        <time dateTime={featured.publishedAt} className="tabular-nums">
                          {formatLocalizedDate(featured.publishedAt, lang)}
                        </time>
                      </div>
                      <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#222C29] leading-tight mb-3">
                        {getLocalizedText(featured.title, lang)}
                      </h2>
                      <p className="text-base text-[#4D5B56] leading-relaxed">
                        {getLocalizedText(featured.excerpt, lang)}
                      </p>
                    </div>
                    <div className="mt-6 pt-4 border-t border-[#EEF2EE]">
                      <Link
                        to={`/news/${featured.slug}`}
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#174B3A] hover:underline"
                      >
                        <span>{t('common:readMore')}</span>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                </article>
              )}

              {rest.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {rest.map((article) => (
                    <NewsCard key={article.id} article={article} />
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </section>
    </div>
  );
}
