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
    <section className="bg-white px-4 py-16 md:px-8 md:py-20">
      <div className="relative mx-auto max-w-6xl overflow-hidden rounded-2xl bg-[#174B3A] text-white">
        <div aria-hidden="true" className="hero-pattern absolute inset-0 opacity-30" />
        <div
          aria-hidden="true"
          className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-[#3DDC84]/20 blur-2xl"
        />
        <div className="relative grid min-w-0 items-center gap-10 p-8 sm:p-10 md:grid-cols-2 lg:gap-14 lg:p-14">
          <div className="min-w-0">
            {kicker && (
              <p className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#86EFAC] ring-1 ring-white/15">
                <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[#3DDC84]" />
                {kicker}
              </p>
            )}
            <h2 className="font-display text-2xl font-bold leading-[1.15] text-white text-balance sm:text-3xl lg:text-4xl">
              {title}
            </h2>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-white/80 sm:text-base">
              {description}
            </p>

            <div className="mt-8 flex min-w-0 flex-wrap items-center gap-3">
              <Button
                asChild
                variant="accent"
                size="lg"
                className="h-auto min-h-12 max-w-full whitespace-normal px-4 py-3 text-center sm:px-8"
              >
                <Link to={primaryTo}>{primaryLabel}</Link>
              </Button>
              {secondaryLabel && secondaryTo && (
                <Button
                  asChild
                  variant="outline"
                  size="lg"
                  className="h-auto min-h-12 max-w-full whitespace-normal border-white/40 px-4 py-3 text-center text-white hover:bg-white hover:text-[#174B3A] sm:px-8"
                >
                  <Link to={secondaryTo}>{secondaryLabel}</Link>
                </Button>
              )}
            </div>
          </div>

          <div className="relative mx-auto flex w-full max-w-sm items-center justify-center">
            <div className="absolute h-[92%] w-[92%] rounded-full bg-white/10" aria-hidden="true" />
            <div className="relative aspect-square w-full overflow-hidden rounded-full border-[6px] border-[#3DDC84]/40">
              <img
                src={COMMUNITY_BANNER_IMG}
                alt=""
                aria-hidden="true"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover object-center"
              />
            </div>
            <span
              aria-hidden="true"
              className="absolute -bottom-4 -left-2 inline-flex h-16 w-16 items-center justify-center rounded-full border-2 border-white bg-white p-2 shadow-lg"
            >
              <img src="/yetf-logo.svg" alt="" className="h-full w-full object-contain" />
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
