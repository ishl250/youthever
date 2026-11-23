import { Link } from 'react-router-dom';
import { Button } from '@/src/components/ui/button';

interface CTASectionProps {
  kicker?: string;
  title: string;
  description: string;
  primaryLabel: string;
  primaryTo: string;
  secondaryLabel?: string;
  secondaryTo?: string;
}

const COMMUNITY_BANNER_IMG = '/src/assets/images/community_impact_rwanda_1795455207207.jpg';

export function CTASection({
  kicker,
  title,
  description,
  primaryLabel,
  primaryTo,
  secondaryLabel,
  secondaryTo,
}: CTASectionProps) {
  return (
    <section className="relative overflow-hidden bg-[#174B3A] text-white">
      <img
        src={COMMUNITY_BANNER_IMG}
        alt=""
        aria-hidden="true"
        referrerPolicy="no-referrer"
        className="absolute inset-0 h-full w-full object-cover object-center opacity-35"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-b from-[#174B3A]/85 via-[#174B3A]/75 to-[#174B3A]/95"
      />

      <div className="relative mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-20 lg:py-24 text-center">
        {kicker && (
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#F28C28] mb-3">
            {kicker}
          </p>
        )}
        <h2 className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-extrabold text-white leading-[1.12] tracking-tight text-balance">
          {title}
        </h2>
        <p className="mt-4 text-base sm:text-lg text-white/90 leading-relaxed max-w-2xl mx-auto">
          {description}
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          <Button asChild variant="accent" size="lg" className="rounded-lg">
            <Link to={primaryTo}>{primaryLabel}</Link>
          </Button>
          {secondaryLabel && secondaryTo && (
            <Button
              asChild
              variant="outline"
              size="lg"
              className="rounded-lg border-white/60 text-white hover:bg-white/15 hover:text-white"
            >
              <Link to={secondaryTo}>{secondaryLabel}</Link>
            </Button>
          )}
        </div>
      </div>
    </section>
  );
}
