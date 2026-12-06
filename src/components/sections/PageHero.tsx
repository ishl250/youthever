import { Breadcrumb, type BreadcrumbItem } from '@/src/components/navigation/Breadcrumb';

interface PageHeroProps {
  kicker?: string;
  title: string;
  subtitle?: string;
  breadcrumbs?: BreadcrumbItem[];
  backgroundImage?: string;
  tone?: 'dark' | 'light';
}

export function PageHero({
  kicker,
  title,
  subtitle,
  breadcrumbs,
  backgroundImage,
  tone = 'dark',
}: PageHeroProps) {
  const isLight = tone === 'light' && !backgroundImage;

  if (isLight) {
    return (
      <section className="border-b border-[#E6EDE8] bg-white">
        <div className="page-shell px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
          {breadcrumbs && breadcrumbs.length > 0 && <Breadcrumb items={breadcrumbs} tone="light" />}
          {kicker && (
            <p className="mt-2 inline-flex items-center gap-2 rounded-full bg-[#E8F6ED] px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#15803D]">
              <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[#2BC46F]" />
              {kicker}
            </p>
          )}
          <h1 className="mt-4 max-w-3xl font-display text-3xl font-bold leading-[1.12] text-[#0B100D] sm:text-4xl lg:text-5xl">
            {title}
          </h1>
          {subtitle && (
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#4B5A52] sm:text-lg">
              {subtitle}
            </p>
          )}
        </div>
      </section>
    );
  }

  return (
    <section className="relative overflow-hidden bg-[#174B3A] text-white">
      <div aria-hidden="true" className="hero-pattern absolute inset-0 opacity-40" />
      {backgroundImage && (
        <>
          <img
            src={backgroundImage}
            alt=""
            aria-hidden="true"
            referrerPolicy="no-referrer"
            className="absolute inset-0 h-full w-full object-cover object-center opacity-25"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#174B3A]/95 via-[#174B3A]/85 to-[#174B3A]/60"
          />
        </>
      )}

      <div className="page-shell relative px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
        {breadcrumbs && breadcrumbs.length > 0 && <Breadcrumb items={breadcrumbs} tone="dark" />}
        {kicker && (
          <p className="mt-2 inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#86EFAC] ring-1 ring-white/15">
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[#3DDC84]" />
            {kicker}
          </p>
        )}
        <h1 className="mt-4 max-w-3xl font-display text-3xl font-bold leading-[1.1] text-white text-balance sm:text-4xl lg:text-5xl">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-white/85 sm:text-lg">
            {subtitle}
          </p>
        )}
      </div>
    </section>
  );
}
