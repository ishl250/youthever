import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowRight, Handshake, HeartHandshake, ShieldCheck, UserPlus, Users } from 'lucide-react';
import { PageHero } from '@/src/components/sections/PageHero';
import { SectionHeading } from '@/src/components/sections/SectionHeading';
import { DirectInvolvementApplicationForm } from '@/src/components/forms/DirectInvolvementApplicationForm';
import { Button } from '@/src/components/ui/button';
import { ResponsiveImage } from '@/src/components/ui/ResponsiveImage';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/src/components/ui/dialog';
import { useDocumentMeta } from '@/src/hooks/useDocumentMeta';
import type { InvolvementTrack } from '@/src/types/foundation';

const VALID_TRACKS: InvolvementTrack[] = ['member', 'mentor', 'volunteer', 'partner'];
const COMMUNITY_IMG = '/src/assets/images/community_impact_rwanda_1795455207207.jpg';
const LEADERSHIP_IMG = '/src/assets/images/leadership_workshop_rwanda_1795455207600.jpg';

export function GetInvolvedPage() {
  const { t } = useTranslation(['contact', 'navigation', 'home', 'common', 'forms']);
  const [searchParams, setSearchParams] = useSearchParams();
  const [isMobile, setIsMobile] = useState(() =>
    window.matchMedia('(max-width: 767px)').matches
  );
  const [isApplicationDialogOpen, setIsApplicationDialogOpen] = useState(false);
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

  useEffect(() => {
    const mediaQuery = window.matchMedia('(max-width: 767px)');
    const handleMediaChange = (event: MediaQueryListEvent) => {
      setIsMobile(event.matches);
      if (!event.matches) setIsApplicationDialogOpen(false);
    };
    mediaQuery.addEventListener('change', handleMediaChange);
    return () => mediaQuery.removeEventListener('change', handleMediaChange);
  }, []);

  const selectTrack = (key: InvolvementTrack) => {
    setSearchParams({ track: key }, { replace: true });
    if (isMobile) setIsApplicationDialogOpen(true);
  };

  const applicationTitle = t(`contact:getInvolved.tracks.${activeTrack}.title`);
  const applicationDescription = t(`contact:getInvolved.tracks.${activeTrack}.description`);
  const applicationForm =
    activeTrack === 'member' || activeTrack === 'mentor' ? (
      <PortalRegistrationCard role={activeTrack} />
    ) : (
      <DirectInvolvementApplicationForm track={activeTrack} />
    );

  return (
    <div>
      <PageHero
        kicker={t('contact:getInvolved.kicker')}
        title={t('contact:getInvolved.title')}
        subtitle={t('contact:getInvolved.subtitle')}
        backgroundImage={COMMUNITY_IMG}
        breadcrumbs={[{ label: t('navigation:getInvolved') }]}
      />

      <section className="py-14 lg:py-20 bg-[#F6F8F5]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
          {/* Interactive Track Selector matching Home page card craft */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {tracks.map(({ key, icon: Icon }, idx) => {
              const isActive = activeTrack === key;
              const isGreenDefault = idx % 2 === 0;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => selectTrack(key)}
                  aria-pressed={isActive}
                  style={{ animationDelay: `${idx * 70}ms` }}
                  className={`form-choice-card text-left rounded-[24px] border p-6 transition-all cursor-pointer flex flex-col justify-between ${
                    isActive
                      ? 'bg-[#174B3A] border-[#174B3A] text-white shadow-[0_20px_40px_-24px_rgba(23,75,58,0.65)]'
                      : 'bg-white border-[#DDE7E0] text-[#0B100D] hover:border-[#3DDC84] hover:shadow-[0_18px_36px_-26px_rgba(23,75,58,0.55)]'
                  }`}
                >
                  <div>
                    <div
                      className={`motion-icon-tile h-11 w-11 rounded-xl flex items-center justify-center mb-4 ${
                        isActive
                          ? 'bg-[#3DDC84] text-[#0B100D]'
                          : isGreenDefault
                            ? 'bg-[#DDFBEA] text-[#174B3A]'
                            : 'bg-[#174B3A] text-white'
                      }`}
                    >
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <h2
                      className={`font-display text-lg font-extrabold mb-1.5 ${
                        isActive ? 'text-white' : 'text-[#0B100D]'
                      }`}
                    >
                      {t(`contact:getInvolved.tracks.${key}.title`)}
                    </h2>
                    <p
                      className={`text-xs sm:text-sm leading-relaxed ${
                        isActive ? 'text-white/85' : 'text-[#4B5A52]'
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
            {!isMobile && (
              <div className="form-panel relative overflow-hidden lg:col-span-8 rounded-[28px] border border-[#DDE7E0] bg-white p-5 shadow-[0_30px_90px_-64px_rgba(23,75,58,0.55)] sm:p-8 lg:p-10">
                <SectionHeading
                  kicker={t('contact:getInvolved.kicker')}
                  title={applicationTitle}
                  subtitle={applicationDescription}
                  className="mb-8"
                />
                {applicationForm}
              </div>
            )}

            <aside className="lg:col-span-4 space-y-6">
              <div className="form-panel rounded-[28px] bg-[#174B3A] text-white p-6 shadow-[0_30px_80px_-50px_rgba(23,75,58,0.8)] sm:p-7 space-y-5">
                <div className="aspect-[16/10] rounded-xl overflow-hidden border border-white/15 bg-[#0E3628]">
                  <ResponsiveImage
                    src={LEADERSHIP_IMG}
                    alt={t('contact:getInvolved.supportTitle')}
                    fallbackTitle={t('contact:getInvolved.supportTitle')}
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="space-y-2.5">
                  <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#3DDC84]">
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

              <div className="rounded-[24px] border border-[#DDE7E0] bg-white p-6 shadow-[0_20px_60px_-50px_rgba(23,75,58,0.5)] sm:p-7 space-y-3">
                <h3 className="font-display text-lg font-extrabold text-[#0B100D]">
                  {t('navigation:memberPortal')}
                </h3>
                <p className="text-sm text-[#4B5A52] leading-relaxed">
                  {t('home:membershipCta.description')}
                </p>
                <div className="pt-1">
                  <Button asChild variant="outline" className="w-full rounded-xl">
                    <Link to="/member">{t('navigation:memberPortal')}</Link>
                  </Button>
                </div>
              </div>

              <div className="rounded-[24px] border border-[#DDE7E0] bg-white p-6 shadow-[0_20px_60px_-50px_rgba(23,75,58,0.5)] sm:p-7 space-y-3">
                <h3 className="font-display text-lg font-extrabold text-[#0B100D]">
                  {t('navigation:applicationStatus')}
                </h3>
                <p className="text-sm text-[#4B5A52] leading-relaxed">
                  {t('forms:applicationStatus.subtitle')}
                </p>
                <div className="pt-1">
                  <Button asChild variant="outline" className="w-full rounded-xl">
                    <Link to="/application-status">{t('forms:applicationStatus.open')}</Link>
                  </Button>
                </div>
              </div>
            </aside>
          </div>

          <Dialog
            open={isMobile && isApplicationDialogOpen}
            onOpenChange={setIsApplicationDialogOpen}
          >
            <DialogContent
              className="max-w-3xl p-4 sm:p-6"
              closeLabel={t('common:close')}
            >
              <DialogHeader className="space-y-2">
                <DialogTitle className="text-xl">{applicationTitle}</DialogTitle>
                <DialogDescription>{applicationDescription}</DialogDescription>
              </DialogHeader>
              <div className="min-w-0">{applicationForm}</div>
            </DialogContent>
          </Dialog>
        </div>
      </section>
    </div>
  );
}

function PortalRegistrationCard({ role }: { role: 'member' | 'mentor' }) {
  const { t } = useTranslation(['contact', 'forms']);
  const roleLabel = t(`forms:options.tracks.${role}`);

  return (
    <div className="rounded-[24px] border border-[#CFE3D7] bg-[#F7FBF8] p-6 sm:p-8">
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#174B3A] text-[#3DDC84]">
        <ShieldCheck className="h-6 w-6" aria-hidden="true" />
      </div>
      <h3 className="mt-5 font-display text-xl font-extrabold leading-tight text-[#0B100D] sm:text-2xl">
        {t('contact:getInvolved.portalRegistration.title', { role: roleLabel })}
      </h3>
      <p className="mt-3 max-w-2xl text-sm leading-6 text-[#4B5A52]">
        {t('contact:getInvolved.portalRegistration.description')}
      </p>
      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <Button asChild variant="accent" size="lg" className="rounded-xl">
          <Link to={`/member?mode=register&role=${role}`}>
            <span>{t('contact:getInvolved.portalRegistration.createAccount')}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </Button>
        <Button asChild variant="outline" size="lg" className="rounded-xl">
          <Link to="/member?mode=signin">
            {t('contact:getInvolved.portalRegistration.signIn')}
          </Link>
        </Button>
      </div>
      <p className="mt-4 text-xs leading-5 text-[#5F6F65]">
        {t('contact:getInvolved.portalRegistration.profileNote')}
      </p>
      <div className="mt-6 border-t border-[#DDE7E0] pt-4">
        <p className="text-xs text-[#5F6F65]">
          {t('contact:getInvolved.portalRegistration.alreadyApplied')}
        </p>
        <Link
          to="/application-status"
          className="mt-2 inline-flex items-center gap-1.5 text-xs font-bold text-[#174B3A] underline-offset-4 hover:underline"
        >
          {t('contact:getInvolved.portalRegistration.checkStatus')}
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
