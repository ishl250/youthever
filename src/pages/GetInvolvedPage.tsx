import { Link, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowRight, Handshake, HeartHandshake, UserPlus, Users } from 'lucide-react';
import { PageHero } from '@/src/components/sections/PageHero';
import { SectionHeading } from '@/src/components/sections/SectionHeading';
import { MembershipApplicationForm } from '@/src/components/forms/MembershipApplicationForm';
import { Button } from '@/src/components/ui/button';
import { ResponsiveImage } from '@/src/components/ui/ResponsiveImage';
import { useDocumentMeta } from '@/src/hooks/useDocumentMeta';
import type { InvolvementTrack } from '@/src/types/foundation';

const VALID_TRACKS: InvolvementTrack[] = ['member', 'mentor', 'volunteer', 'partner'];
const COMMUNITY_IMG = '/src/assets/images/community_impact_rwanda_1795455207207.jpg';
const LEADERSHIP_IMG = '/src/assets/images/leadership_workshop_rwanda_1795455207600.jpg';

export function GetInvolvedPage() {
  const { t } = useTranslation(['contact', 'navigation', 'home', 'common']);
  const [searchParams, setSearchParams] = useSearchParams();
  const rawTrack = searchParams.get('track') as InvolvementTrack | null;
  const activeTrack: InvolvementTrack =
    rawTrack && VALID_TRACKS.includes(rawTrack) ? rawTrack : 'member';

  useDocumentMeta({
    title: t('navigation:getInvolved'),
    description: t('contact:getInvolved.subtitle'),
  });

  const tracks = [
    { key: 'member', icon: UserPlus },
    { key: 'mentor', icon: Users },
    { key: 'volunteer', icon: HeartHandshake },
    { key: 'partner', icon: Handshake },
  ] as const;

  const selectTrack = (key: InvolvementTrack) => {
    setSearchParams({ track: key }, { replace: true });
  };

  return (
    <div>
      <PageHero
        kicker={t('contact:getInvolved.kicker')}
        title={t('contact:getInvolved.title')}
        subtitle={t('contact:getInvolved.subtitle')}
        backgroundImage={COMMUNITY_IMG}
        breadcrumbs={[{ label: t('navigation:getInvolved') }]}
      />

      <section className="py-14 lg:py-20 bg-[#F7F8F4]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
          {/* Interactive Track Selector matching Home page card craft */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {tracks.map(({ key, icon: Icon }, idx) => {
              const isActive = activeTrack === key;
              const isOrangeDefault = idx % 2 === 0;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => selectTrack(key)}
                  aria-pressed={isActive}
                  className={`text-left rounded-2xl border p-6 transition-colors cursor-pointer flex flex-col justify-between ${
                    isActive
                      ? 'bg-[#174B3A] border-[#174B3A] text-white'
                      : 'bg-white border-[#D8E2DC] text-[#222C29] hover:border-[#174B3A]'
                  }`}
                >
                  <div>
                    <div
                      className={`h-11 w-11 rounded-xl flex items-center justify-center mb-4 ${
                        isActive
                          ? 'bg-[#F28C28] text-[#222C29]'
                          : isOrangeDefault
                            ? 'bg-[#F28C28] text-[#222C29]'
                            : 'bg-[#174B3A] text-white'
                      }`}
                    >
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <h2
                      className={`font-display text-lg font-extrabold mb-1.5 ${
                        isActive ? 'text-white' : 'text-[#222C29]'
                      }`}
                    >
                      {t(`contact:getInvolved.tracks.${key}.title`)}
                    </h2>
                    <p
                      className={`text-xs sm:text-sm leading-relaxed ${
                        isActive ? 'text-white/85' : 'text-[#4D5B56]'
                      }`}
                    >
                      {t(`contact:getInvolved.tracks.${key}.description`)}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            <div className="lg:col-span-8 rounded-2xl border border-[#D8E2DC] bg-white p-7 sm:p-10">
              <SectionHeading
                kicker={t('contact:getInvolved.kicker')}
                title={t(`contact:getInvolved.tracks.${activeTrack}.title`)}
                subtitle={t(`contact:getInvolved.tracks.${activeTrack}.description`)}
                className="mb-8"
              />
              <MembershipApplicationForm defaultTrack={activeTrack} />
            </div>

            <aside className="lg:col-span-4 space-y-6">
              <div className="rounded-2xl bg-[#174B3A] text-white p-7 space-y-5">
                <div className="aspect-[16/10] rounded-xl overflow-hidden border border-white/15 bg-[#103529]">
                  <ResponsiveImage
                    src={LEADERSHIP_IMG}
                    alt={t('contact:getInvolved.supportTitle')}
                    fallbackTitle={t('contact:getInvolved.supportTitle')}
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="space-y-2.5">
                  <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#F28C28]">
                    {t('home:partnerships.kicker')}
                  </p>
                  <h3 className="font-display text-xl font-extrabold text-white">
                    {t('contact:getInvolved.supportTitle')}
                  </h3>
                  <p className="text-sm text-white/85 leading-relaxed">
                    {t('contact:getInvolved.supportDescription')}
                  </p>
                </div>
                <Button asChild variant="accent" size="lg" className="w-full rounded-xl">
                  <Link to="/contact?type=partnership">
                    <span>{t('contact:getInvolved.supportBtn')}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </Button>
              </div>

              <div className="rounded-2xl border border-[#D8E2DC] bg-white p-7 space-y-3">
                <h3 className="font-display text-lg font-extrabold text-[#222C29]">
                  {t('navigation:memberPortal')}
                </h3>
                <p className="text-sm text-[#4D5B56] leading-relaxed">
                  {t('home:membershipCta.description')}
                </p>
                <div className="pt-1">
                  <Button asChild variant="outline" className="w-full rounded-xl">
                    <Link to="/member">{t('navigation:memberPortal')}</Link>
                  </Button>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </div>
  );
}
