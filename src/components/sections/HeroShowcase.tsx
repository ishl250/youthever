import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { Button } from '@/src/components/ui/button';
import type { CmsPage, Language } from '@/src/types/foundation';
import {
  getHeroLayerZIndex,
  getNextHeroIndex,
  getPrevHeroIndex,
  HERO_SLIDE_DURATION_MS,
} from '@/src/utils/heroSlider';

const HERO_IMAGES = [
  '/src/assets/images/hero_rwandan_youth_library_1795455207752.jpg',
  '/src/assets/images/leadership_workshop_rwanda_1795455207600.jpg',
  '/src/assets/images/youth_tech_innovation_1795455207660.jpg',
  '/src/assets/images/community_impact_rwanda_1795455207207.jpg',
] as const;

interface HeroSlideMeta {
  label: string;
  alt: string;
}

export function HeroShowcase({ pageContent }: { pageContent?: CmsPage }) {
  const { t, i18n } = useTranslation(['home', 'common']);
  const lang = (i18n.language === 'rw' ? 'rw' : 'en') as Language;
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [slideState, setSlideState] = useState<{ active: number; prev: number | null }>({
    active: 0,
    prev: null,
  });
  const [isPaused, setIsPaused] = useState(false);

  const activeIndex = slideState.active;
  const prevIndex = slideState.prev;
  const slidesMeta = t('home:hero.slides', { returnObjects: true }) as HeroSlideMeta[];
  const heroImages = pageContent?.imageUrl
    ? [pageContent.imageUrl, ...HERO_IMAGES.slice(1)]
    : HERO_IMAGES;
  const slideCount = heroImages.length;
  const localizedHeroText = (value: { en: string; rw: string } | undefined, fallback: string) =>
    value?.[lang]?.trim() || fallback;

  useEffect(() => {
    if (isPaused || prefersReducedMotion) return undefined;
    const timer = window.setInterval(() => {
      setSlideState((curr) => ({
        active: getNextHeroIndex(curr.active, slideCount),
        prev: curr.active,
      }));
    }, HERO_SLIDE_DURATION_MS);
    return () => window.clearInterval(timer);
  }, [activeIndex, isPaused, prefersReducedMotion, slideCount]);

  const activeMeta = slidesMeta[activeIndex] || {
    label: t('home:hero.eyebrow'),
    alt: t('home:hero.imageAlt'),
  };

  return (
    <section
      aria-roledescription="carousel"
      aria-label={t('home:hero.eyebrow')}
      className="relative overflow-hidden bg-[#174B3A] text-white"
    >
      <div aria-hidden="true" className="hero-pattern absolute inset-0 opacity-30" />
      <div
        aria-hidden="true"
        className="absolute -left-24 top-16 hidden h-[420px] w-[420px] rounded-full border-[40px] border-white/5 md:block"
      />
      <div
        aria-hidden="true"
        className="absolute -bottom-28 -right-16 h-72 w-72 rounded-full bg-[#3DDC84]/15 blur-2xl"
      />

      <div className="relative mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-10 px-4 pb-24 pt-12 sm:px-6 md:grid-cols-2 md:gap-10 md:pb-28 md:pt-16 lg:px-8">
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="min-w-0 max-w-xl text-center md:text-left"
        >
          <p className="mb-5 inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-white/85 ring-1 ring-white/15">
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[#3DDC84]" />
            {localizedHeroText(pageContent?.body, t('home:hero.eyebrow'))}
          </p>

          <h1 className="font-display text-4xl font-semibold leading-[1.12] text-white text-balance sm:text-5xl lg:text-6xl">
            {localizedHeroText(pageContent?.title, t('home:hero.title'))}
          </h1>

          <p className="mx-auto mt-5 max-w-lg text-sm font-light leading-7 text-white/80 sm:text-base md:mx-0">
            {localizedHeroText(pageContent?.subtitle, t('home:hero.description'))}
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3 md:justify-start">
            <Button asChild variant="accent" size="lg">
              <Link to="/member?mode=register">{t('home:hero.secondaryCta')}</Link>
            </Button>
            <Button
              asChild
              variant="outline"
              size="lg"
              className="border-white/40 text-white hover:bg-white hover:text-[#174B3A]"
            >
              <Link to="/what-we-do">
                <span>{t('home:hero.primaryCta')}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </motion.div>

        <div className="relative mx-auto flex w-full max-w-xl min-w-0 flex-col items-center justify-center">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            aria-hidden="true"
            viewBox="0 0 120 120"
            className="absolute -top-7 right-1 z-20 h-16 w-16 -rotate-12 text-[#3DDC84] drop-shadow-[0_2px_8px_rgba(11,16,13,0.65)]"
          >
            <path
              d="M17 97C38 60 72 33 108 22"
              stroke="currentColor"
              strokeWidth="4"
              strokeLinecap="round"
            />
            <path
              d="M96 15L109 22L101 35"
              stroke="currentColor"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>

          <div className="relative aspect-[4/3] w-full">
            <div
              aria-hidden="true"
              className="absolute -inset-3 rounded-2xl border border-white/15"
            />
            <div className="relative h-full w-full overflow-hidden rounded-2xl border-[6px] border-white/20 bg-[#0E3628] shadow-2xl">
              <div aria-hidden="true" className="absolute inset-0 z-[1] overflow-hidden rounded-2xl">
                {heroImages.map((src, idx) => {
                  const isActive = idx === activeIndex;
                  const isPrev = prevIndex !== null && idx === prevIndex;
                  const isVisible = isActive || isPrev;
                  const zIndex = getHeroLayerZIndex(idx, activeIndex, prevIndex);
                  const slideMeta = slidesMeta[idx];

                  return (
                    <motion.img
                      key={src}
                      src={src}
                      alt={slideMeta?.alt || t('home:hero.imageAlt')}
                      referrerPolicy="no-referrer"
                      loading="eager"
                      decoding="async"
                      initial={{ opacity: idx === 0 ? 1 : 0 }}
                      animate={{ opacity: isVisible ? (isActive ? 1 : 0) : 0 }}
                      style={{ zIndex }}
                      transition={{
                        opacity: {
                          duration: isActive ? (prefersReducedMotion ? 0.15 : 0.9) : 0,
                          ease: [0.22, 1, 0.36, 1],
                        },
                      }}
                      className="absolute inset-0 h-full w-full object-cover object-center"
                    />
                  );
                })}
              </div>
              <div
                aria-hidden="true"
                className="absolute inset-0 z-[2] bg-gradient-to-t from-[#0E3628]/70 via-transparent to-transparent"
              />
              <span
                aria-live="polite"
                data-testid="hero-active-scene"
                className="absolute bottom-4 left-4 z-[3] max-w-[calc(100%-2rem)] rounded-full bg-[#0B100D]/70 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.1em] text-white backdrop-blur-sm sm:bottom-5 sm:left-5"
              >
                0{activeIndex + 1} · {activeMeta.label}
              </span>
            </div>

            <span
              aria-hidden="true"
              className="absolute -right-2 -top-3 z-10 inline-flex h-14 w-14 items-center justify-center rounded-full border-2 border-white bg-white p-1.5 shadow-lg sm:-right-3 sm:-top-4"
            >
              <img src="/yetf-logo.svg" alt="" className="h-full w-full object-contain" />
            </span>
          </div>

          {/* Controls */}
          <div className="mt-8 flex w-full max-w-sm flex-col items-center gap-4">
            <div
              className="grid w-full grid-cols-4 gap-2"
              role="tablist"
              aria-label={t('home:hero.eyebrow')}
            >
              {heroImages.map((src, idx) => {
                const isActive = idx === activeIndex;
                const slideMeta = slidesMeta[idx];
                return (
                  <button
                    key={src}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-label={`0${idx + 1} ${slideMeta?.label || ''}`}
                    onClick={() =>
                      setSlideState((curr) =>
                        curr.active === idx ? curr : { active: idx, prev: curr.active }
                      )
                    }
                    className="group cursor-pointer rounded py-1 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3DDC84]"
                  >
                    <span
                      className={`mb-1.5 block font-display text-[10px] font-semibold tabular-nums transition-colors ${
                        isActive ? 'text-[#86EFAC]' : 'text-white/50 group-hover:text-white'
                      }`}
                    >
                      0{idx + 1}
                    </span>
                    <span className="block h-[3px] w-full overflow-hidden rounded-full bg-white/25">
                      {isActive ? (
                        <motion.span
                          key={`progress-${activeIndex}-${isPaused ? 'paused' : 'play'}`}
                          initial={{ scaleX: isPaused || prefersReducedMotion ? 1 : 0 }}
                          animate={{ scaleX: 1 }}
                          transition={{
                            duration:
                              isPaused || prefersReducedMotion
                                ? 0.2
                                : HERO_SLIDE_DURATION_MS / 1000,
                            ease: 'linear',
                          }}
                          style={{ transformOrigin: 'left' }}
                          className="block h-full w-full bg-[#3DDC84]"
                        />
                      ) : (
                        <span className="block h-full w-0 bg-white/60" />
                      )}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label={t('home:hero.prevSlide')}
                onClick={() =>
                  setSlideState((curr) => ({
                    active: getPrevHeroIndex(curr.active, slideCount),
                    prev: curr.active,
                  }))
                }
                className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-white/70 bg-white text-[#174B3A] shadow-lg transition-colors hover:bg-[#3DDC84] hover:text-[#0B100D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3DDC84] focus-visible:ring-offset-2 focus-visible:ring-offset-[#174B3A]"
              >
                <ChevronLeft className="h-5 w-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label={isPaused ? t('home:hero.playSlides') : t('home:hero.pauseSlides')}
                aria-pressed={isPaused}
                onClick={() => setIsPaused((prev) => !prev)}
                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20"
              >
                {isPaused ? (
                  <Play className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                )}
              </button>
              <button
                type="button"
                aria-label={t('home:hero.nextSlide')}
                onClick={() =>
                  setSlideState((curr) => ({
                    active: getNextHeroIndex(curr.active, slideCount),
                    prev: curr.active,
                  }))
                }
                className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-white/70 bg-white text-[#174B3A] shadow-lg transition-colors hover:bg-[#3DDC84] hover:text-[#0B100D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3DDC84] focus-visible:ring-offset-2 focus-visible:ring-offset-[#174B3A]"
              >
                <ChevronRight className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>

    </section>
  );
}
