import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowUpRight } from 'lucide-react';
import { ResponsiveImage } from '@/src/components/ui/ResponsiveImage';
import { getLocalizedText } from '@/src/utils/cmsHelpers';
import { formatLocalizedDate } from '@/src/utils/format';
import type { Language, NewsArticle } from '@/src/types/foundation';

export function NewsCard({ article }: { article: NewsArticle }) {
  const { i18n, t } = useTranslation(['news', 'common']);
  const lang = (i18n.language === 'rw' ? 'rw' : 'en') as Language;

  const title = getLocalizedText(article.title, lang);
  const excerpt = getLocalizedText(article.excerpt, lang);
  const categoryLabel = t(`news:categories.${article.category}`);

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-[#E6EDE8] bg-white transition-all duration-200 hover:-translate-y-1 hover:shadow-lg">
      <div className="aspect-[16/10] w-full overflow-hidden bg-[#E3EFE7]">
        <ResponsiveImage
          src={article.imageUrl}
          alt={getLocalizedText(article.imageCaption, lang) || title}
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
            <time dateTime={article.publishedAt} className="tabular-nums text-[#5C6B63]">
              {formatLocalizedDate(article.publishedAt, lang)}
            </time>
          </div>
          <h3 className="mb-2 font-display text-lg font-semibold leading-snug text-[#0B100D] transition-colors group-hover:text-[#174B3A]">
            {title}
          </h3>
          <p className="mb-4 text-sm leading-relaxed text-[#4B5A52]">{excerpt}</p>
        </div>
        <div className="border-t border-[#EFF4F0] pt-4">
          <Link
            to={`/news/${article.slug}`}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#174B3A] hover:text-[#15803D]"
          >
            <span>{t('common:readMore')}</span>
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}
