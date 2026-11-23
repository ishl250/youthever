import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowRight } from 'lucide-react';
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
    <article className="flex flex-col rounded-lg border border-[#D8E2DC] bg-white overflow-hidden transition-colors hover:border-[#174B3A]">
      <div className="aspect-[4/3] w-full overflow-hidden bg-[#DCE9E1]">
        <ResponsiveImage
          src={article.imageUrl}
          alt={getLocalizedText(article.imageCaption, lang) || title}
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
            <time dateTime={article.publishedAt} className="tabular-nums">
              {formatLocalizedDate(article.publishedAt, lang)}
            </time>
          </div>
          <h3 className="font-display text-lg font-bold text-[#222C29] leading-snug mb-2">
            {title}
          </h3>
          <p className="text-sm text-[#4D5B56] leading-relaxed mb-4">{excerpt}</p>
        </div>
        <div className="pt-4 border-t border-[#EEF2EE]">
          <Link
            to={`/news/${article.slug}`}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#174B3A] hover:underline"
          >
            <span>{t('common:readMore')}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}
