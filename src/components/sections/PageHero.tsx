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
      <section className="bg-white border-b border-[#D8E2DC]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
          {breadcrumbs && breadcrumbs.length > 0 && <Breadcrumb items={breadcrumbs} tone="light" />}
          {kicker && (
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#D97716] mb-3">
              {kicker}
            </p>
          )}
          <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#222C29] max-w-3xl leading-[1.12] tracking-tight">
            {title}
          </h1>
          {subtitle && (
            <p className="mt-4 text-base sm:text-lg text-[#4D5B56] max-w-2xl leading-relaxed">
              {subtitle}
            </p>
          )}
        </div>
      </section>
    );
  }

  return (
    <section className="relative overflow-hidden bg-[#174B3A] text-white">
      {backgroundImage && (
        <>
          <img
            src={backgroundImage}
            alt=""
            aria-hidden="true"
            referrerPolicy="no-referrer"
            className="absolute inset-0 h-full w-full object-cover object-center opacity-35"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#174B3A]/95 via-[#174B3A]/85 to-[#174B3A]/55"
          />
        </>
      )}

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 sm:py-16 lg:py-20">
        {breadcrumbs && breadcrumbs.length > 0 && <Breadcrumb items={breadcrumbs} tone="dark" />}
        {kicker && (
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#F28C28] mb-3">
            {kicker}
          </p>
        )}
        <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white max-w-3xl leading-[1.1] tracking-tight text-balance">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-4 text-base sm:text-lg text-white/90 max-w-2xl leading-relaxed">
            {subtitle}
          </p>
        )}
      </div>
    </section>
  );
}
