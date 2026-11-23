export const HERO_SLIDE_DURATION_MS = 4500;

export type HeroKenBurnsTarget = {
  opacity: number;
  scale: number;
  x: string;
  y: string;
};

export function getNextHeroIndex(currentIndex: number, totalSlides: number): number {
  if (totalSlides <= 0) return 0;
  return (currentIndex + 1) % totalSlides;
}

export function getPrevHeroIndex(currentIndex: number, totalSlides: number): number {
  if (totalSlides <= 0) return 0;
  return (currentIndex - 1 + totalSlides) % totalSlides;
}

export function getHeroLayerZIndex(
  slideIndex: number,
  activeIndex: number,
  prevIndex: number | null
): number {
  if (slideIndex === activeIndex) return 2;
  if (prevIndex !== null && slideIndex === prevIndex) return 1;
  return 0;
}

export function getHeroKenBurnsTarget(
  _slideIndex: number,
  isVisible: boolean,
  isActive: boolean,
  reducedMotion: boolean
): HeroKenBurnsTarget {
  if (reducedMotion) {
    return {
      opacity: isVisible ? 1 : 0,
      scale: 1,
      x: '0%',
      y: '0%',
    };
  }
  return {
    opacity: isVisible ? 1 : 0,
    scale: isActive || isVisible ? 1 : 1.065,
    x: '0%',
    y: '0%',
  };
}
