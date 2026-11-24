import { useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Clock, Mail, MapPin, Phone } from 'lucide-react';
import { PageHero } from '@/src/components/sections/PageHero';
import { SectionHeading } from '@/src/components/sections/SectionHeading';
import { ContactForm, type ContactInquiryType } from '@/src/components/forms/ContactForm';
import { ResponsiveImage } from '@/src/components/ui/ResponsiveImage';
import { usePublicBootstrap } from '@/src/hooks/useFoundationData';
import { useDocumentMeta } from '@/src/hooks/useDocumentMeta';

const HERO_LIBRARY_IMG = '/src/assets/images/hero_rwandan_youth_library_1795455207752.jpg';
const VALID_INQUIRY_TYPES: ContactInquiryType[] = [
  'general',
  'partnership',
  'mentorship',
  'media',
  'support',
];

export function ContactPage() {
  const { t } = useTranslation(['contact', 'navigation', 'common']);
  const { data } = usePublicBootstrap();
  const [searchParams] = useSearchParams();
  const rawType = searchParams.get('type') as ContactInquiryType | null;
  const defaultType: ContactInquiryType =
    rawType && VALID_INQUIRY_TYPES.includes(rawType) ? rawType : 'general';

  useDocumentMeta({
    title: t('navigation:contact'),
    description: t('contact:subtitle'),
  });

  const settings = data?.settings;

  return (
    <div>
      <PageHero
        kicker={t('contact:kicker')}
        title={t('contact:title')}
        subtitle={t('contact:subtitle')}
        backgroundImage={HERO_LIBRARY_IMG}
        breadcrumbs={[{ label: t('navigation:contact') }]}
      />

      <section className="py-14 lg:py-20 bg-[#F7F8F4]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          <aside className="lg:col-span-5 space-y-6">
            <div className="rounded-2xl bg-[#174B3A] text-white p-7 sm:p-8 space-y-6">
              <div className="aspect-[16/9] rounded-xl overflow-hidden border border-white/15 bg-[#103529]">
                <ResponsiveImage
                  src={HERO_LIBRARY_IMG}
                  alt={t('contact:addressValue')}
                  fallbackTitle={t('contact:headquartersTitle')}
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
              </div>

              <div>
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#F28C28] mb-1.5">
                  {t('contact:kicker')}
                </p>
                <h2 className="font-display text-2xl font-extrabold text-white">
                  {t('contact:headquartersTitle')}
                </h2>
              </div>

              <div className="space-y-4 text-sm text-white/90">
                <div className="flex items-start gap-3">
                  <MapPin className="h-5 w-5 text-[#F28C28] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{settings?.address || t('contact:addressValue')}</span>
                </div>
                <div className="flex items-center gap-3">
                  <Mail className="h-5 w-5 text-[#F28C28] shrink-0" aria-hidden="true" />
                  <a
                    href={`mailto:${settings?.contactEmail || 'contact@youthevertaskforce.org'}`}
                    className="font-semibold text-white hover:text-[#F28C28] transition-colors"
                  >
                    {settings?.contactEmail || 'contact@youthevertaskforce.org'}
                  </a>
                </div>
                <div className="flex items-center gap-3">
                  <Phone className="h-5 w-5 text-[#F28C28] shrink-0" aria-hidden="true" />
                  <span className="tabular-nums">
                    <a href="tel:0787377750" className="hover:text-[#F28C28] transition-colors">
                      {settings?.contactPhone || '0787377750'}
                    </a>
                  </span>
                </div>
                <div className="flex items-start gap-3">
                  <Clock className="h-5 w-5 text-[#F28C28] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{t('contact:hoursValue')}</span>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-[#D8E2DC] bg-white p-7 space-y-2">
              <h3 className="font-display text-base font-extrabold text-[#174B3A]">
                {t('contact:mapTitle')}
              </h3>
              <p className="text-xs sm:text-sm text-[#4D5B56] leading-relaxed">
                {t('contact:mapNote')}
              </p>
            </div>
          </aside>

          <div className="lg:col-span-7 rounded-2xl border border-[#D8E2DC] bg-white p-7 sm:p-10">
            <SectionHeading
              kicker={t('contact:kicker')}
              title={t('contact:formTitle')}
              subtitle={t('contact:formSubtitle')}
              className="mb-8"
            />
            <ContactForm defaultType={defaultType} />
          </div>
        </div>
      </section>
    </div>
  );
}
