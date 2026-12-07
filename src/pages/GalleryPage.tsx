import { useEffect, useMemo, useRef, useState } from 'react';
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
const GALLERY_GAP = 12;

type GalleryItem = { asset: MediaAsset; ratio: number };
type GalleryRow = { height: number; items: GalleryItem[] };

function fallbackRatio(asset: MediaAsset) {
  let hash = 0;
  for (let index = 0; index < asset.id.length; index += 1) {
    hash = (hash * 31 + asset.id.charCodeAt(index)) % 997;
  }
  const ratios = [4 / 3, 3 / 4, 1, 16 / 10, 4 / 5, 3 / 2];
  return ratios[hash % ratios.length];
}

function buildGalleryRows(
  assets: MediaAsset[],
  ratios: Record<string, number>,
  width: number
): GalleryRow[] {
  if (width <= 0) return [];
  const targetHeight = width < 480 ? 160 : width < 768 ? 200 : width < 1280 ? 250 : 285;
  const rows: GalleryRow[] = [];
  let current: GalleryItem[] = [];
  let ratioSum = 0;

  const flush = (isLast: boolean) => {
    if (current.length === 0) return;
    const available = Math.max(width - GALLERY_GAP * (current.length - 1), 1);
    const naturalHeight = available / ratioSum;
    rows.push({
      height: isLast ? Math.min(naturalHeight, targetHeight) : naturalHeight,
      items: current,
    });
    current = [];
    ratioSum = 0;
  };

  assets.forEach((asset) => {
    const ratio = ratios[asset.id] || fallbackRatio(asset);
    current.push({ asset, ratio });
    ratioSum += ratio;
    const available = Math.max(width - GALLERY_GAP * (current.length - 1), 1);
    const rowHeight = available / ratioSum;
    if (rowHeight <= targetHeight || current.length >= 6) flush(false);
  });
  flush(true);
  return rows;
}

export function GalleryPage() {
  const { t, i18n } = useTranslation(['impact', 'navigation', 'home', 'common']);
  const lang = (i18n.language === 'rw' ? 'rw' : 'en') as Language;
  const { data, isLoading } = usePublicBootstrap();

  const [category, setCategory] = useState<MediaAsset['category'] | 'all'>('all');
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [containerWidth, setContainerWidth] = useState(1200);
  const [imageRatios, setImageRatios] = useState<Record<string, number>>({});
  const galleryRef = useRef<HTMLDivElement>(null);

  useDocumentMeta({
    title: t('navigation:gallery'),
    description: t('impact:galleryPage.subtitle'),
  });

  const filteredMedia = useMemo(
    () => filterMediaAssets(data?.media || [], category),
    [data?.media, category]
  );
  const selectedAsset = activeIndex !== null ? filteredMedia[activeIndex] ?? null : null;
  const rows = useMemo(
    () => buildGalleryRows(filteredMedia, imageRatios, containerWidth),
    [filteredMedia, imageRatios, containerWidth]
  );

  useEffect(() => {
    setActiveIndex(null);
  }, [category]);

  useEffect(() => {
    const element = galleryRef.current;
    if (!element) return;
    const updateWidth = () => setContainerWidth(element.clientWidth);
    updateWidth();
    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', updateWidth);
      return () => window.removeEventListener('resize', updateWidth);
    }
    const observer = new ResizeObserver(updateWidth);
    observer.observe(element);
    return () => observer.disconnect();
  }, [isLoading, filteredMedia.length]);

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
            <div ref={galleryRef} className="space-y-3 overflow-hidden">
              {rows.map((row) => (
                <div
                  key={row.items.map((item) => item.asset.id).join('-')}
                  className="flex justify-start"
                  style={{ gap: GALLERY_GAP }}
                >
                  {row.items.map(({ asset, ratio }) => {
                    const idx = filteredMedia.findIndex((item) => item.id === asset.id);
                    const caption = getLocalizedText(asset.caption, lang);
                    return (
                      <button
                        key={asset.id}
                        type="button"
                        onClick={() => setActiveIndex(idx)}
                        aria-label={`${t('impact:galleryPage.inspectScene')}: ${asset.title}. ${caption}`}
                        className="group relative shrink-0 overflow-hidden rounded-xl border border-[#DDE7E0] bg-[#E3EFE7] text-left cursor-pointer transition-colors hover:border-[#174B3A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#174B3A] focus-visible:ring-offset-2"
                        style={{
                          width: `${Math.max(1, row.height * ratio)}px`,
                          height: `${row.height}px`,
                        }}
                      >
                        <ResponsiveImage
                          src={asset.url}
                          alt={getLocalizedText(asset.altText, lang)}
                          fallbackTitle={asset.title}
                          loading="lazy"
                          onLoad={(event) => {
                            const { naturalWidth, naturalHeight } = event.currentTarget;
                            if (!naturalWidth || !naturalHeight) return;
                            const nextRatio = naturalWidth / naturalHeight;
                            setImageRatios((current) => {
                              const existing = current[asset.id];
                              if (existing && Math.abs(existing - nextRatio) < 0.01) return current;
                              return { ...current, [asset.id]: nextRatio };
                            });
                          }}
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                        />
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#071F17]/90 via-[#071F17]/20 to-transparent"
                        />
                        <span
                          aria-hidden="true"
                          className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-[#174B3A] opacity-0 shadow-sm transition-opacity group-hover:opacity-100"
                        >
                          <Expand className="h-3.5 w-3.5" />
                        </span>
                        <span className="absolute inset-x-0 bottom-0 block p-3.5">
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#174B3A]">
                            <Camera className="h-3 w-3" aria-hidden="true" />
                            {t(`impact:galleryPage.categories.${asset.category}`)}
                          </span>
                          <span className="mt-2 line-clamp-2 block font-display text-sm font-extrabold text-white sm:text-base">
                            {asset.title}
                          </span>
                          <span className="mt-1 hidden line-clamp-2 text-xs leading-5 text-white/75 sm:block">
                            {caption}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>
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
        primaryTo="/member?mode=register"
        secondaryLabel={t('navigation:impact')}
        secondaryTo="/impact"
      />
    </div>
  );
}
