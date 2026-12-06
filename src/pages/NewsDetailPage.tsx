import { Link, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { ArrowLeft, Share2 } from 'lucide-react';
import { PageHero } from '@/src/components/sections/PageHero';
import { NewsCard } from '@/src/components/cards/NewsCard';
import { Button } from '@/src/components/ui/button';
import { ResponsiveImage } from '@/src/components/ui/ResponsiveImage';
import { usePublicBootstrap } from '@/src/hooks/useFoundationData';
import { useDocumentMeta } from '@/src/hooks/useDocumentMeta';
import { filterNewsArticles, getLocalizedText, splitArticleBody } from '@/src/utils/cmsHelpers';
import { formatLocalizedDate } from '@/src/utils/format';
import type { Language } from '@/src/types/foundation';

export function NewsDetailPage() {
  const { slug } = useParams();
  const { t, i18n } = useTranslation(['news', 'navigation', 'common']);
  const lang = (i18n.language === 'rw' ? 'rw' : 'en') as Language;
  const { data } = usePublicBootstrap();

  const published = filterNewsArticles(data?.news || [], { language: lang });
  const article = published.find((a) => a.slug === slug);

  const title = article ? getLocalizedText(article.title, lang) : t('navigation:news');
  const excerpt = article ? getLocalizedText(article.excerpt, lang) : '';
  const imageCaption = article ? getLocalizedText(article.imageCaption, lang) : '';

  useDocumentMeta({
    title,
    description: excerpt,
    imageUrl: article?.imageUrl,
    imageAlt: imageCaption || title,
    type: article ? 'article' : 'website',
  });

  if (!article) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <p className="text-base text-[#4B5A52] mb-6">{t('common:noResults')}</p>
        <Button asChild variant="outline">
          <Link to="/news">{t('news:backToNews')}</Link>
        </Button>
      </div>
    );
  }

  const related = published.filter((a) => a.id !== article.id).slice(0, 2);

  const handleShare = async () => {
    const shareUrl = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title, text: excerpt, url: shareUrl });
        return;
      } catch {
        // fallback to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      toast.success(t('common:linkCopied'));
    } catch {
      toast.info(shareUrl);
    }
  };

  return (
    <div>
      <PageHero
        kicker={t(`news:categories.${article.category}`)}
        title={title}
        subtitle={excerpt}
        breadcrumbs={[
          { label: t('navigation:news'), to: '/news' },
          { label: title },
        ]}
      />

      <article className="py-12 lg:py-16 bg-[#F6F8F5]">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#DDE7E0] text-xs sm:text-sm text-[#4B5A52]">
            <div className="flex flex-wrap items-center gap-x-2">
              <span>
                {t('news:publishedOn')}{' '}
                <time dateTime={article.publishedAt} className="font-semibold text-[#0B100D] tabular-nums">
                  {formatLocalizedDate(article.publishedAt, lang)}
                </time>
              </span>
              <span aria-hidden="true">·</span>
              <span>
                {t('news:byAuthor')} <strong className="text-[#0B100D]">{article.author}</strong>
              </span>
            </div>
            <Button type="button" variant="outline" size="sm" onClick={handleShare}>
              <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t('common:share')}</span>
            </Button>
          </div>

          <div>
            <div className="aspect-[16/9] rounded-lg overflow-hidden border border-[#DDE7E0] bg-[#E3EFE7]">
              <ResponsiveImage
                src={article.imageUrl}
                alt={getLocalizedText(article.imageCaption, lang)}
                fallbackTitle={title}
                className="w-full h-full object-cover"
              />
            </div>
            <p className="mt-2.5 text-xs text-[#4B5A52] italic">
              {getLocalizedText(article.imageCaption, lang)}
            </p>
          </div>

          <div className="rounded-lg border border-[#DDE7E0] bg-white p-7 sm:p-10">
            <div className="max-w-prose space-y-5 text-base text-[#0B100D] leading-relaxed">
              {splitArticleBody(getLocalizedText(article.body, lang)).map((para, idx) => (
                  <p key={idx}>{para}</p>
                ))}
            </div>
          </div>

          <Link
            to="/news"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#174B3A] hover:underline"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>{t('news:backToNews')}</span>
          </Link>

          {related.length > 0 && (
            <div className="pt-10 border-t border-[#DDE7E0]">
              <h2 className="font-display text-2xl font-bold text-[#0B100D] mb-6">
                {t('news:relatedArticles')}
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {related.map((rel) => (
                  <NewsCard key={rel.id} article={rel} />
                ))}
              </div>
            </div>
          )}
        </div>
      </article>
    </div>
  );
}
