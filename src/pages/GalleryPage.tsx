import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Camera, ChevronLeft, ChevronRight, Expand, Info } from 'lucide-react';
import { PageHero } from '@/src/components/sections/PageHero';
import { CTASection } from '@/src/components/sections/CTASection';
import { ResponsiveImage } from '@/src/components/ui/ResponsiveImage';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/src/components/ui/dialog';
import { usePublicBootstrap } from '@/src/hooks/useFoundationData';
import { useDocumentMeta } from '@/src/hooks/useDocumentMeta';
import { filterMediaAssets, getLocalizedText } from '@/src/utils/cmsHelpers';
import { cn } from '@/src/lib/utils';
import type { Language, MediaAsset } from '@/src/types/foundation';

const GALLERY_CATEGORIES: Array<MediaAsset['category'] | 'all'> = [
  'all',
  'library',
  'leadership',
  'entrepreneurship',
  'technology',
  'community',
];

const HERO_LIBRARY_IMG = '/src/assets/images/hero_rwandan_youth_library_1795455207752.jpg';

export function GalleryPage() {
  const { t, i18n } = useTranslation(['impact', 'navigation', 'home', 'common']);
  const lang = (i18n.language === 'rw' ? 'rw' : 'en') as Language;
  const { data, isLoading } = usePublicBootstrap();

  const [category, setCategory] = useState<MediaAsset['category'] | 'all'>('all');
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  useDocumentMeta({
    title: t('navigation:gallery'),
    description: t('impact:galleryPage.subtitle'),
  });

  const filteredMedia = filterMediaAssets(data?.media || [], category);
  const selectedAsset = activeIndex !== null ? filteredMedia[activeIndex] ?? null : null;

  useEffect(() => {
    setActiveIndex(null);
  }, [category]);

  useEffect(() => {
    if (activeIndex === null || filteredMedia.length === 0) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        setActiveIndex((prev) => (prev === null ? null : (prev + 1) % filteredMedia.length));
      } else if (e.key === 'ArrowLeft') {
        setActiveIndex((prev) =>
          prev === null ? null : (prev - 1 + filteredMedia.length) % filteredMedia.length
        );
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeIndex, filteredMedia.length]);

  return (
    <div>
      <PageHero
        kicker={t('impact:galleryPage.kicker')}
        title={t('impact:galleryPage.title')}
        subtitle={t('impact:galleryPage.subtitle')}
        backgroundImage={HERO_LIBRARY_IMG}
        breadcrumbs={[
          { label: t('navigation:impact'), to: '/impact' },
          { label: t('navigation:gallery') },
        ]}
      />

      <section className="py-12 lg:py-16 bg-[#F6F8F5]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
          {/* Photographic Transparency Callout */}
          <div className="rounded-2xl border border-[#DDE7E0] bg-white p-6 flex flex-col sm:flex-row sm:items-center gap-4">
            <div className="h-11 w-11 rounded-xl bg-[#F1F6F2] text-[#174B3A] flex items-center justify-center shrink-0">
              <Info className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="font-display text-base font-extrabold text-[#174B3A]">
                {t('impact:galleryPage.disclosureTitle')}
              </h2>
              <p className="text-sm text-[#4B5A52] mt-1 leading-relaxed">
                {t('impact:galleryPage.disclosureBody')}
              </p>
            </div>
          </div>

          {/* Category Filter Toolbar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div
              className="flex flex-wrap items-center gap-2"
              role="group"
              aria-label={t('impact:galleryPage.kicker')}
            >
              {GALLERY_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  aria-pressed={category === cat}
                  className={cn(
                    'px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap',
                    category === cat
                      ? 'bg-[#174B3A] text-white border-[#174B3A]'
                      : 'bg-white text-[#4B5A52] border-[#DDE7E0] hover:border-[#174B3A] hover:text-[#174B3A]'
                  )}
                >
                  {t(`impact:galleryPage.categories.${cat}`)}
                </button>
              ))}
            </div>
            <span className="text-xs font-semibold text-[#4B5A52] tabular-nums">
              {t('impact:galleryPage.showingLabel', { count: filteredMedia.length })}
            </span>
          </div>

          {/* Gallery Photo Grid */}
          {isLoading ? (
            <p className="text-sm text-[#4B5A52]">{t('common:loading')}</p>
          ) : filteredMedia.length === 0 ? (
            <div className="rounded-2xl border border-[#DDE7E0] bg-white p-10 text-center">
              <p className="text-sm text-[#4B5A52] mb-3">{t('common:noResults')}</p>
              <button
                type="button"
                onClick={() => setCategory('all')}
                className="text-sm font-bold text-[#174B3A] hover:underline cursor-pointer"
              >
                {t('common:clearFilters')}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredMedia.map((asset, idx) => (
                <button
                  key={asset.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-label={`${t('impact:galleryPage.inspectScene')}: ${asset.title}`}
                  className="group text-left rounded-2xl border border-[#DDE7E0] bg-white overflow-hidden transition-colors hover:border-[#174B3A] flex flex-col cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#174B3A]"
                >
                  <div className="aspect-[4/3] w-full bg-[#E3EFE7] relative overflow-hidden">
                    <ResponsiveImage
                      src={asset.url}
                      alt={getLocalizedText(asset.altText, lang)}
                      fallbackTitle={asset.title}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                    <span
                      aria-hidden="true"
                      className="absolute bottom-3 right-3 h-9 w-9 rounded-full bg-[#174B3A]/90 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Expand className="h-4 w-4" />
                    </span>
                  </div>
                  <div className="p-5 flex-1 flex flex-col justify-between space-y-2">
                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#15803D]">
                      <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{t(`impact:galleryPage.categories.${asset.category}`)}</span>
                    </div>
                    <h3 className="font-display text-base font-extrabold text-[#0B100D] group-hover:text-[#174B3A] transition-colors">
                      {asset.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#4B5A52] leading-relaxed">
                      {getLocalizedText(asset.caption, lang)}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Accessible Lightbox Modal */}
      <Dialog
        open={selectedAsset !== null}
        onOpenChange={(open) => {
          if (!open) setActiveIndex(null);
        }}
      >
        <DialogContent className="max-w-4xl p-5 sm:p-6" closeLabel={t('common:close')}>
          {selectedAsset && (
            <>
              <DialogHeader>
                <div className="text-xs font-bold uppercase tracking-wider text-[#15803D] mb-1">
                  {t(`impact:galleryPage.categories.${selectedAsset.category}`)}
                </div>
                <DialogTitle>{selectedAsset.title}</DialogTitle>
                <DialogDescription>{getLocalizedText(selectedAsset.caption, lang)}</DialogDescription>
              </DialogHeader>

              <div className="aspect-[16/10] w-full rounded-xl overflow-hidden bg-[#E3EFE7] border border-[#DDE7E0]">
                <ResponsiveImage
                  src={selectedAsset.url}
                  alt={getLocalizedText(selectedAsset.altText, lang)}
                  fallbackTitle={selectedAsset.title}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="flex items-center justify-between gap-4 pt-1 text-xs text-[#4B5A52]">
                <span>{t('common:representativePhotoNote')}</span>
                {filteredMedia.length > 1 && activeIndex !== null && (
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        setActiveIndex(
                          (activeIndex - 1 + filteredMedia.length) % filteredMedia.length
                        )
                      }
                      aria-label={t('impact:galleryPage.previousPhoto')}
                      className="h-9 w-9 rounded-full border border-[#DDE7E0] bg-white text-[#174B3A] hover:bg-[#174B3A] hover:text-white inline-flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <span className="tabular-nums font-semibold">
                      {activeIndex + 1} / {filteredMedia.length}
                    </span>
                    <button
                      type="button"
                      onClick={() => setActiveIndex((activeIndex + 1) % filteredMedia.length)}
                      aria-label={t('impact:galleryPage.nextPhoto')}
                      className="h-9 w-9 rounded-full border border-[#DDE7E0] bg-white text-[#174B3A] hover:bg-[#174B3A] hover:text-white inline-flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      <CTASection
        kicker={t('home:membershipCta.kicker')}
        title={t('home:membershipCta.title')}
        description={t('home:membershipCta.description')}
        primaryLabel={t('home:membershipCta.primaryBtn')}
        primaryTo="/get-involved"
        secondaryLabel={t('navigation:impact')}
        secondaryTo="/impact"
      />
    </div>
  );
}
