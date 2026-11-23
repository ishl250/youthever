import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { Button } from '@/src/components/ui/button';
import {
  getHeroKenBurnsTarget,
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

export function HeroShowcase() {
  const { t } = useTranslation(['home', 'common']);
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [slideState, setSlideState] = useState<{ active: number; prev: number | null }>({
    active: 0,
    prev: null,
  });
  const [isPaused, setIsPaused] = useState(false);

  const activeIndex = slideState.active;
  const prevIndex = slideState.prev;
  const slidesMeta = t('home:hero.slides', { returnObjects: true }) as HeroSlideMeta[];
  const slideCount = HERO_IMAGES.length;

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
      {/* Pre-mounted 4-image GPU compositor cross-fade & Ken Burns layer */}
      <div aria-hidden="true" className="absolute inset-0 z-[1] overflow-hidden">
        {HERO_IMAGES.map((src, idx) => {
          const isActive = idx === activeIndex;
          const isPrev = prevIndex !== null && idx === prevIndex;
          const isVisible = isActive || isPrev;
          const zIndex = getHeroLayerZIndex(idx, activeIndex, prevIndex);
          const slideMeta = slidesMeta[idx];
          const target = getHeroKenBurnsTarget(idx, isVisible, isActive, prefersReducedMotion);

          return (
            <motion.img
              key={src}
              src={src}
              alt={slideMeta?.alt || t('home:hero.imageAlt')}
              referrerPolicy="no-referrer"
              loading="eager"
              decoding="async"
              initial={
                idx === 0
                  ? {
                      opacity: 1,
                      scale: prefersReducedMotion ? 1 : 1.065,
                      x: '0%',
                      y: '0%',
                    }
                  : {
                      opacity: 0,
                      scale: prefersReducedMotion ? 1 : 1.065,
                      x: '0%',
                      y: '0%',
                    }
              }
              animate={target}
              style={{ zIndex }}
              transition={{
                opacity: {
                  duration: isActive ? (prefersReducedMotion ? 0.15 : 0.95) : 0,
                  ease: [0.22, 1, 0.36, 1],
                },
                scale: {
                  duration: isActive && !prefersReducedMotion ? 5.6 : 0.01,
                  ease: 'easeOut',
                },
              }}
              className="absolute inset-0 h-full w-full object-cover object-center"
            />
          );
        })}
      </div>

      {/* Stable high-contrast institutional gradient scrims */}
      <div
        aria-hidden="true"
        className="absolute inset-0 z-[3] bg-gradient-to-r from-[#174B3A]/95 via-[#174B3A]/82 to-[#174B3A]/30"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 z-[3] bg-gradient-to-t from-[#174B3A]/85 via-transparent to-transparent"
      />

      <div className="relative z-[4] mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-20 pb-14 sm:pt-24 sm:pb-14 lg:pt-28 lg:pb-16">
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="max-w-2xl"
        >
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#F28C28] mb-4">
            {t('home:hero.eyebrow')}
          </p>
          <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-extrabold text-white leading-[1.08] tracking-tight text-balance">
            {t('home:hero.title')}
          </h1>
          <p className="mt-5 text-base sm:text-lg text-white/90 leading-relaxed max-w-xl">
            {t('home:hero.description')}
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Button asChild variant="accent" size="lg" className="rounded-lg">
              <Link to="/get-involved">{t('home:hero.secondaryCta')}</Link>
            </Button>
            <Button
              asChild
              variant="outline"
              size="lg"
              className="rounded-lg border-white/60 text-white hover:bg-white/15 hover:text-white"
            >
              <Link to="/what-we-do">
                <span>{t('home:hero.primaryCta')}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </motion.div>

        {/* Bottom editorial 4-scene progress & controls bar */}
        <div className="mt-14 pt-6 border-t border-white/15 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-1">
            <p
              aria-live="polite"
              data-testid="hero-active-scene"
              className="text-xs font-bold uppercase tracking-[0.12em] text-[#F28C28] tabular-nums"
            >
              0{activeIndex + 1} · {activeMeta.label}
            </p>
            <p className="text-[11px] text-white/75 italic max-w-md">
              {t('common:representativePhotoNote')}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            {/* 4 interactive progress indicators */}
            <div className="grid grid-cols-4 gap-2.5 w-full sm:w-64" role="tablist" aria-label={t('home:hero.eyebrow')}>
              {HERO_IMAGES.map((src, idx) => {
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
                    className="group text-left py-1 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F28C28] rounded"
                  >
                    <span
                      className={`block font-display text-[11px] font-bold tabular-nums mb-1.5 transition-colors ${
                        isActive ? 'text-[#F28C28]' : 'text-white/65 group-hover:text-white'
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
                          className="block h-full w-full bg-[#F28C28]"
                        />
                      ) : (
                        <span className="block h-full w-0 bg-white/60" />
                      )}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Prev / Pause / Next controls */}
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                aria-label={t('home:hero.prevSlide')}
                onClick={() =>
                  setSlideState((curr) => ({
                    active: getPrevHeroIndex(curr.active, slideCount),
                    prev: curr.active,
                  }))
                }
                className="h-9 w-9 rounded-lg border border-white/25 bg-[#103529]/60 hover:bg-white/15 text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label={isPaused ? t('home:hero.playSlides') : t('home:hero.pauseSlides')}
                aria-pressed={isPaused}
                onClick={() => setIsPaused((prev) => !prev)}
                className="h-9 w-9 rounded-lg border border-white/25 bg-[#103529]/60 hover:bg-white/15 text-white flex items-center justify-center transition-colors cursor-pointer"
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
                className="h-9 w-9 rounded-lg border border-white/25 bg-[#103529]/60 hover:bg-white/15 text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
