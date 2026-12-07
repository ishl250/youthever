import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  ArrowRight,
  CheckCircle2,
  Compass,
  Eye,
  Handshake,
  Info,
  Lightbulb,
  ShieldCheck,
  Target,
  Users,
} from 'lucide-react';
import { Button } from '@/src/components/ui/button';
import { PageHero } from '@/src/components/sections/PageHero';
import { SectionHeading } from '@/src/components/sections/SectionHeading';
import { CTASection } from '@/src/components/sections/CTASection';
import { ResponsiveImage } from '@/src/components/ui/ResponsiveImage';
import {
  OptedInMemberCard,
  TeamUnitCard,
  type TeamUnitItem,
} from '@/src/components/cards/TeamUnitCard';
import { useDocumentMeta } from '@/src/hooks/useDocumentMeta';
import { usePublicBootstrap } from '@/src/hooks/useFoundationData';
import { getLocalizedText } from '@/src/utils/cmsHelpers';
import type { Language } from '@/src/types/foundation';

const HERO_LIBRARY_IMG = '/src/assets/images/hero_rwandan_youth_library_1795455207752.jpg';
const LEADERSHIP_IMG = '/src/assets/images/leadership_workshop_rwanda_1795455207600.jpg';
const ENTREPRENEURS_IMG = '/src/assets/images/youth_entrepreneurs_rwanda_1795455207513.jpg';

const VALUE_ICONS = [Compass, Users, ShieldCheck, Lightbulb, Handshake] as const;

export function AboutPage() {
  const { t, i18n } = useTranslation(['about', 'navigation', 'home', 'common']);
  const { hash } = useLocation();
  const { data } = usePublicBootstrap();
  const lang = (i18n.language === 'rw' ? 'rw' : 'en') as Language;
  const aboutPage = data?.pages.find(
    (page) => page.slug === 'about' && page.status === 'published'
  );
  const localizedAboutText = (value: { en: string; rw: string } | undefined) =>
    value?.[lang]?.trim() || '';

  useEffect(() => {
    if (hash === '#team') {
      const el = document.getElementById('team');
      if (el) {
        const timer = window.setTimeout(() => {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 80);
        return () => window.clearTimeout(timer);
      }
    }
    return undefined;
  }, [hash]);

  useDocumentMeta({
    title: localizedAboutText(aboutPage?.title) || t('navigation:about'),
    description:
      localizedAboutText(aboutPage?.seoDescription) ||
      localizedAboutText(aboutPage?.subtitle) ||
      t('about:hero.subtitle'),
  });

  const coreValues = t('about:coreValues.items', { returnObjects: true }) as Array<{
    key: string;
    title: string;
    description: string;
  }>;
  const principles = t('about:foundingPrinciples.items', { returnObjects: true }) as string[];
  const historyItems = t('about:history.items', { returnObjects: true }) as Array<{
    phase: string;
    title: string;
    description: string;
  }>;
  const fallbackTeamUnits = t('about:team.units', { returnObjects: true }) as TeamUnitItem[];
  const teamUnits = data?.teamUnits.length
    ? data.teamUnits.map((unit) => ({
        key: unit.key,
        role: getLocalizedText(unit.role, lang),
        title: getLocalizedText(unit.title, lang),
        description: getLocalizedText(unit.description, lang),
        focus: getLocalizedText(unit.focus, lang),
        targetRoute: unit.targetRoute,
      }))
    : fallbackTeamUnits;
  const publicMembers = data?.publicMembers || [];
  const aboutStory = localizedAboutText(aboutPage?.body);

  return (
    <div>
      <PageHero
        kicker={t('about:hero.kicker')}
        title={localizedAboutText(aboutPage?.title) || t('about:hero.title')}
        subtitle={localizedAboutText(aboutPage?.subtitle) || t('about:hero.subtitle')}
        backgroundImage={aboutPage?.imageUrl || HERO_LIBRARY_IMG}
        breadcrumbs={[{ label: t('navigation:about') }]}
      />

      {/* Our Story & Editorial Mosaic */}
      <section className="py-16 lg:py-24 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            {/* Editorial Narrative */}
            <div className="lg:col-span-6 space-y-6">
              <SectionHeading
                kicker={t('about:ourStory.kicker')}
                title={t('about:ourStory.title')}
              />
              {aboutStory ? (
                <p className="whitespace-pre-line text-base leading-relaxed text-[#4B5A52]">
                  {aboutStory}
                </p>
              ) : (
                <>
                  <p className="text-base text-[#4B5A52] leading-relaxed">{t('about:ourStory.p1')}</p>
                  <p className="text-base text-[#4B5A52] leading-relaxed">{t('about:ourStory.p2')}</p>
                </>
              )}

              <div className="pt-6 border-t border-[#DDE7E0]">
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#15803D] mb-2">
                  {t('about:whoWeAre.kicker')}
                </p>
                <h2 className="font-display text-2xl font-extrabold text-[#0B100D] mb-3">
                  {t('about:whoWeAre.title')}
                </h2>
                <p className="text-base text-[#4B5A52] leading-relaxed">{t('about:whoWeAre.p1')}</p>
              </div>
            </div>

            {/* Elora Asymmetric Two-Image Mosaic */}
            <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-12 gap-5 items-end">
              <div className="sm:col-span-7">
                <div className="relative pb-6 pl-0 sm:pl-4">
                  <div className="aspect-[4/5] rounded-2xl overflow-hidden border border-[#DDE7E0] bg-[#E3EFE7]">
                    <ResponsiveImage
                      src={LEADERSHIP_IMG}
                      alt={t('about:mosaic.primaryAlt')}
                      fallbackTitle={t('about:mosaic.badgePrimary')}
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="mt-4 sm:mt-0 sm:absolute sm:bottom-0 sm:left-0 rounded-xl bg-[#174B3A] text-white px-5 py-4 max-w-[230px]">
                    <div className="font-display text-base font-extrabold leading-tight">
                      {t('about:mosaic.badgePrimary')}
                    </div>
                    <div className="mt-1 text-xs text-white/80">
                      {t('about:mosaic.badgeSecondary')}
                    </div>
                  </div>
                </div>
              </div>

              <div className="sm:col-span-5 space-y-4">
                <div className="aspect-[4/3] rounded-2xl overflow-hidden border border-[#DDE7E0] bg-[#E3EFE7]">
                  <ResponsiveImage
                    src={ENTREPRENEURS_IMG}
                    alt={t('about:mosaic.secondaryAlt')}
                    fallbackTitle={t('about:whoWeAre.title')}
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                </div>
                <p className="text-xs text-[#4B5A52] italic leading-relaxed">
                  {t('common:representativePhotoNote')}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Vision & Mission */}
      <section className="py-16 lg:py-20 bg-[#F6F8F5] border-y border-[#DDE7E0]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="rounded-2xl border border-[#DDE7E0] bg-[#F1F6F2] p-8 sm:p-10 flex flex-col justify-between gap-4">
            <div className="h-12 w-12 rounded-xl bg-[#174B3A] text-white flex items-center justify-center">
              <Eye className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="font-display text-2xl font-extrabold text-[#174B3A] mb-3">
                {t('about:visionMission.visionTitle')}
              </h2>
              <p className="text-base text-[#0B100D] leading-relaxed">
                {t('about:visionMission.visionBody')}
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-[#DDE7E0] bg-white p-8 sm:p-10 flex flex-col justify-between gap-4">
            <div className="h-12 w-12 rounded-xl bg-[#16A34A] text-[#0B100D] flex items-center justify-center">
              <Target className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="font-display text-2xl font-extrabold text-[#174B3A] mb-3">
                {t('about:visionMission.missionTitle')}
              </h2>
              <p className="text-base text-[#0B100D] leading-relaxed">
                {t('about:visionMission.missionBody')}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Core Values */}
      <section className="py-16 lg:py-24 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            kicker={t('about:coreValues.kicker')}
            title={t('about:coreValues.title')}
            className="mb-10"
          />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-6">
            {coreValues.map((val, idx) => {
              const Icon = VALUE_ICONS[idx % VALUE_ICONS.length];
              const isGreen = idx % 2 === 0;
              return (
                <div
                  key={val.key}
                  className={`rounded-2xl border border-[#DDE7E0] bg-[#F6F8F5] p-7 flex flex-col justify-between ${
                    idx < 3 ? 'lg:col-span-2' : 'lg:col-span-3'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-5">
                      <div
                        className={`h-11 w-11 rounded-xl flex items-center justify-center ${
                          isGreen
                            ? 'bg-[#16A34A] text-[#0B100D]'
                            : 'bg-[#174B3A] text-white'
                        }`}
                      >
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </div>
                      <span className="font-display text-xs font-extrabold tracking-[0.14em] tabular-nums text-[#15803D]">
                        0{idx + 1}
                      </span>
                    </div>
                    <h3 className="font-display text-xl font-extrabold text-[#0B100D] mb-2">
                      {val.title}
                    </h3>
                    <p className="text-sm text-[#4B5A52] leading-relaxed">{val.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Founding Principles & History */}
      <section className="py-16 lg:py-20 bg-[#F6F8F5] border-y border-[#DDE7E0]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-12">
          <div>
            <SectionHeading
              kicker={t('about:foundingPrinciples.kicker')}
              title={t('about:foundingPrinciples.title')}
              className="mb-6"
            />
            <ul className="space-y-4">
              {principles.map((p, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-3.5 rounded-2xl border border-[#DDE7E0] bg-white p-5"
                >
                  <CheckCircle2 className="h-5 w-5 text-[#174B3A] shrink-0 mt-0.5" aria-hidden="true" />
                  <span className="text-sm sm:text-base text-[#0B100D] leading-relaxed">{p}</span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <SectionHeading
              kicker={t('about:history.kicker')}
              title={t('about:history.title')}
              className="mb-6"
            />
            <div className="space-y-4">
              {historyItems.map((item, idx) => (
                <div key={idx} className="rounded-2xl border border-[#DDE7E0] bg-white p-6">
                  <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#15803D] mb-1.5">
                    0{idx + 1} · {item.phase}
                  </p>
                  <h3 className="font-display text-lg font-extrabold text-[#0B100D] mb-1.5">
                    {item.title}
                  </h3>
                  <p className="text-sm text-[#4B5A52] leading-relaxed">{item.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Foundation Team & Operational Units */}
      <section id="team" className="py-16 lg:py-24 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-7 space-y-5">
              <SectionHeading
                kicker={t('about:team.kicker')}
                title={t('about:team.title')}
                subtitle={t('about:team.subtitle')}
              />
              <div className="rounded-xl border border-[#DDE7E0] bg-[#F6F8F5] p-4 flex items-start gap-3 text-xs sm:text-sm text-[#4B5A52] leading-relaxed">
                <Info className="h-4 w-4 text-[#174B3A] shrink-0 mt-0.5" aria-hidden="true" />
                <span>{t('about:team.privacyNotice')}</span>
              </div>
              <div className="flex flex-wrap gap-3 pt-1">
                <Button
                  asChild
                  variant="accent"
                  size="lg"
                  className="h-auto min-h-12 w-full shrink px-3 text-center whitespace-normal rounded-lg sm:w-auto sm:shrink-0 sm:px-7"
                >
                  <Link to="/get-involved?track=mentor">
                    <span>{t('about:team.joinTeamCta')}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </Button>
                <Button asChild variant="outline" size="lg" className="rounded-lg">
                  <Link to="/contact">{t('about:team.reachTeamCta')}</Link>
                </Button>
              </div>
            </div>

            <div className="lg:col-span-5 space-y-2.5">
              <div className="aspect-[16/10] rounded-2xl overflow-hidden border border-[#DDE7E0] bg-[#E3EFE7]">
                <ResponsiveImage
                  src={HERO_LIBRARY_IMG}
                  alt={t('home:hero.imageAlt')}
                  fallbackTitle={t('about:team.title')}
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
              </div>
              <p className="text-xs text-[#4B5A52] italic">
                {t('common:representativePhotoNote')}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {teamUnits.map((unit, idx) => (
              <TeamUnitCard
                key={unit.key}
                unit={unit}
                index={idx}
                surface="ivory"
                actionLabel={t('about:team.reachDeskLink')}
              />
            ))}
          </div>

          {publicMembers.length > 0 && (
            <div className="pt-4 border-t border-[#DDE7E0]">
              <h3 className="font-display text-lg font-extrabold text-[#0B100D] mb-5">
                {t('about:team.optedInTitle')}
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {publicMembers.map((member) => (
                  <OptedInMemberCard key={member.id} member={member} surface="ivory" />
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Deep Forest-Green Governance & Strategic Direction Spotlight */}
      <section className="py-16 lg:py-20 bg-[#174B3A] text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="rounded-2xl border border-white/15 bg-white/5 p-8 sm:p-10">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#16A34A] mb-2">
              {t('about:governance.kicker')}
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-white mb-4">
              {t('about:governance.title')}
            </h2>
            <p className="text-sm sm:text-base text-white/85 leading-relaxed">
              {t('about:governance.description')}
            </p>
          </div>
          <div className="rounded-2xl border border-white/15 bg-white/5 p-8 sm:p-10 flex flex-col justify-center">
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-white mb-4">
              {t('about:governance.directionTitle')}
            </h2>
            <p className="text-sm sm:text-base text-white/85 leading-relaxed">
              {t('about:governance.directionText')}
            </p>
          </div>
        </div>
      </section>

      <CTASection
        kicker={t('home:membershipCta.kicker')}
        title={t('home:membershipCta.title')}
        description={t('home:membershipCta.description')}
        primaryLabel={t('home:membershipCta.primaryBtn')}
        primaryTo="/member?mode=register"
        secondaryLabel={t('navigation:programs')}
        secondaryTo="/programs"
      />
    </div>
  );
}
