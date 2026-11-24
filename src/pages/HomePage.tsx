import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  ArrowRight,
  Award,
  BriefcaseBusiness,
  CheckCircle2,
  GraduationCap,
  Handshake,
  HeartHandshake,
  Layers,
  UserPlus,
  Users,
} from 'lucide-react';
import { Button } from '@/src/components/ui/button';
import { ResponsiveImage } from '@/src/components/ui/ResponsiveImage';
import { HeroShowcase } from '@/src/components/sections/HeroShowcase';
import { SectionHeading } from '@/src/components/sections/SectionHeading';
import { CTASection } from '@/src/components/sections/CTASection';
import { PillarCard } from '@/src/components/cards/PillarCard';
import { ProgramCard } from '@/src/components/cards/ProgramCard';
import { TestimonialCard } from '@/src/components/cards/TestimonialCard';
import { OpportunityCard } from '@/src/components/cards/OpportunityCard';
import { PartnerLogo } from '@/src/components/cards/PartnerLogo';
import { NewsCard } from '@/src/components/cards/NewsCard';
import {
  OptedInMemberCard,
  TeamUnitCard,
  type TeamUnitItem,
} from '@/src/components/cards/TeamUnitCard';
import { usePublicBootstrap } from '@/src/hooks/useFoundationData';
import { useDocumentMeta } from '@/src/hooks/useDocumentMeta';
import {
  filterApprovedPublicPrograms,
  filterNewsArticles,
  filterOpportunities,
  getLocalizedText,
} from '@/src/utils/cmsHelpers';
import { formatNumber } from '@/src/utils/format';
import type { Language, PillarId } from '@/src/types/foundation';

const PILLAR_ORDER: PillarId[] = [
  'youth-database',
  'youth-development',
  'leadership',
  'investment',
  'achievements',
];

const LEADERSHIP_IMG = '/src/assets/images/leadership_workshop_rwanda_1795455207600.jpg';
const ENTREPRENEURS_IMG = '/src/assets/images/youth_entrepreneurs_rwanda_1795455207513.jpg';
const TECH_IMG = '/src/assets/images/youth_tech_innovation_1795455207660.jpg';
const COMMUNITY_IMG = '/src/assets/images/community_impact_rwanda_1795455207207.jpg';

export function HomePage() {
  const { t, i18n } = useTranslation(['home', 'common', 'programs', 'navigation', 'about']);
  const lang = (i18n.language === 'rw' ? 'rw' : 'en') as Language;
  const { data } = usePublicBootstrap();

  useDocumentMeta({
    title: t('common:brandName'),
    description: t('home:hero.description'),
  });

  const approvedPrograms = filterApprovedPublicPrograms(data?.programs || [], 'all');
  const spotlightProgram = approvedPrograms[0];
  const secondaryPrograms = approvedPrograms.slice(1, 4);

  const openOpportunities = filterOpportunities(data?.opportunities || [], {
    language: lang,
  }).slice(0, 4);
  const latestNews = filterNewsArticles(data?.news || [], { language: lang }).slice(0, 3);
  const partners = data?.partners || [];
  const publicMembers = data?.publicMembers || [];
  const partnershipTracks = t('home:partnerships.tracks', { returnObjects: true }) as Array<{
    title: string;
    description: string;
  }>;
  const teamUnits = t('about:team.units', { returnObjects: true }) as TeamUnitItem[];
  const defaultQuotes = t('home:stories.defaultQuotes', { returnObjects: true }) as Array<{
    quote: string;
    name: string;
    role: string;
    context: string;
  }>;

  const stats = data?.stats;

  const engagementWays = [
    { key: 'member', icon: UserPlus, accentBg: 'bg-[#F28C28] text-[#222C29]' },
    { key: 'mentor', icon: Users, accentBg: 'bg-[#174B3A] text-white' },
    { key: 'volunteer', icon: HeartHandshake, accentBg: 'bg-[#F28C28] text-[#222C29]' },
    { key: 'partner', icon: Handshake, accentBg: 'bg-[#174B3A] text-white' },
  ] as const;

  const verifiedStats = [
    {
      label: t('home:impactSection.statLabels.strategicPillars'),
      value: formatNumber(5, lang),
      icon: Layers,
    },
    {
      label: t('home:impactSection.statLabels.approvedPrograms'),
      value: formatNumber(
        (stats?.approvedActiveProgramsCount || 0) + (stats?.approvedUpcomingProgramsCount || 0),
        lang
      ),
      icon: GraduationCap,
    },
    {
      label: t('home:impactSection.statLabels.verifiedProjects'),
      value: formatNumber(stats?.verifiedProjectsCount || 0, lang),
      icon: Award,
    },
    {
      label: t('home:impactSection.statLabels.openOpportunities'),
      value: formatNumber(stats?.openOpportunitiesCount || 0, lang),
      icon: BriefcaseBusiness,
    },
  ];

  return (
    <div>
      {/* 1. Full-Bleed Animated 4-Scene Documentary Hero */}
      <HeroShowcase />
      <section className="bg-[#174B3A] py-4">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-sm font-semibold text-white">Attending a YETF meeting or event?</p>
          <Button asChild variant="accent" size="lg" className="rounded-xl">
            <Link to="/attendance">Register attendance <ArrowRight className="h-4 w-4" /></Link>
          </Button>
        </div>
      </section>

      {/* 2. About Editorial Mosaic + Vision & Mission */}
      <section className="relative overflow-hidden bg-white py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            {/* Left tall rounded portrait with anchored dark forest summary block */}
            <div className="lg:col-span-4">
              <div className="relative pb-6 pl-0 sm:pl-4">
                <div className="aspect-[4/5] rounded-2xl overflow-hidden border border-[#D8E2DC] bg-[#DCE9E1]">
                  <ResponsiveImage
                    src={LEADERSHIP_IMG}
                    alt={t('home:whoWeAre.title')}
                    fallbackTitle={t('home:whoWeAre.kicker')}
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="mt-4 sm:mt-0 sm:absolute sm:bottom-0 sm:left-0 rounded-xl bg-[#174B3A] text-white px-5 py-4 max-w-[220px]">
                  <div className="font-display text-base font-extrabold leading-tight">
                    {t('home:whoWeAre.overlayPrimary')}
                  </div>
                  <div className="mt-1 text-xs text-white/80">
                    {t('home:whoWeAre.overlaySecondary')}
                  </div>
                </div>
              </div>
              <p className="mt-2 text-xs text-[#4D5B56] italic">
                {t('common:representativePhotoNote')}
              </p>
            </div>

            {/* Center narrative + Vision & Mission */}
            <div className="lg:col-span-5 space-y-5">
              <SectionHeading
                kicker={t('home:whoWeAre.kicker')}
                title={t('home:whoWeAre.title')}
              />
              <p className="text-base text-[#4D5B56] leading-relaxed">
                {t('home:whoWeAre.paragraph1')}
              </p>
              <p className="text-base text-[#4D5B56] leading-relaxed">
                {t('home:whoWeAre.paragraph2')}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="rounded-xl border border-[#D8E2DC] bg-[#F7F8F4] p-5">
                  <h3 className="font-display text-sm font-extrabold uppercase tracking-wider text-[#174B3A] mb-2">
                    {t('home:visionMission.visionTitle')}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#4D5B56] leading-relaxed">
                    {t('home:visionMission.visionText')}
                  </p>
                </div>
                <div className="rounded-xl border border-[#D8E2DC] bg-[#F7F8F4] p-5">
                  <h3 className="font-display text-sm font-extrabold uppercase tracking-wider text-[#174B3A] mb-2">
                    {t('home:visionMission.missionTitle')}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#4D5B56] leading-relaxed">
                    {t('home:visionMission.missionText')}
                  </p>
                </div>
              </div>

              <div className="pt-2">
                <Button asChild variant="accent" size="lg" className="rounded-lg">
                  <Link to="/about">
                    <span>{t('home:whoWeAre.cta')}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </Button>
              </div>
            </div>

            {/* Right editorial pull quote + documentary accent frame */}
            <div className="lg:col-span-3 flex flex-col justify-between gap-8 lg:pt-6">
              <blockquote className="font-display italic text-xl font-bold text-[#174B3A] leading-snug lg:text-right">
                “{t('home:whoWeAre.pullQuote')}”
              </blockquote>

              <div className="aspect-[4/3] rounded-2xl overflow-hidden border border-[#D8E2DC] bg-[#DCE9E1]">
                <ResponsiveImage
                  src={ENTREPRENEURS_IMG}
                  alt={t('home:visionMission.title')}
                  fallbackTitle={t('home:visionMission.kicker')}
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>

          {/* Centered bridge banner */}
          <div className="mt-14 flex justify-center">
            <Link
              to="/get-involved"
              className="inline-flex flex-wrap items-center justify-center gap-4 rounded-full bg-[#174B3A] px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-[#103529]"
            >
              <span>{t('home:whoWeAre.bridgeBanner')}</span>
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#F28C28]">
                <span>{t('home:whoWeAre.bridgeCta')}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </span>
            </Link>
          </div>
        </div>
      </section>

      {/* 3. Five Strategic Pillars — Photographic Grid */}
      <section className="py-20 lg:py-24 bg-[#F7F8F4] border-t border-[#D8E2DC]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end mb-12">
            <div className="lg:col-span-7">
              <SectionHeading
                kicker={t('home:pillars.kicker')}
                title={t('home:pillars.title')}
              />
            </div>
            <div className="lg:col-span-5 lg:pb-1 space-y-3">
              <p className="text-sm sm:text-base text-[#4D5B56] leading-relaxed">
                {t('home:pillars.subtitle')}
              </p>
              <Link
                to="/what-we-do"
                className="inline-flex items-center gap-1.5 text-sm font-bold text-[#D97716] hover:text-[#174B3A] transition-colors"
              >
                <span>{t('home:pillars.exploreAll')}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-6">
            {PILLAR_ORDER.map((pillarId, idx) => (
              <PillarCard
                key={pillarId}
                pillarId={pillarId}
                index={idx}
                title={t(`programs:whatWeDo.pillars.${pillarId}.title`)}
                summary={t(`programs:whatWeDo.pillars.${pillarId}.summary`)}
                className={idx < 3 ? 'lg:col-span-2' : 'lg:col-span-3'}
              />
            ))}
          </div>
        </div>
      </section>

      {/* 4. Deep Forest-Green Verified Impact Showcase */}
      <section className="bg-[#174B3A] text-white py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-5 space-y-5">
              <SectionHeading
                tone="dark"
                kicker={t('home:impactSection.kicker')}
                title={t('home:impactSection.title')}
                subtitle={t('home:impactSection.subtitle')}
              />
              <p className="flex items-start gap-2.5 text-xs text-white/80 leading-relaxed">
                <CheckCircle2 className="h-4 w-4 text-[#F28C28] shrink-0 mt-0.5" aria-hidden="true" />
                <span>{t('home:impactSection.transparencyNote')}</span>
              </p>
              <div className="pt-2">
                <Button asChild variant="accent" size="lg" className="rounded-lg">
                  <Link to="/impact">
                    <span>{t('home:impactSection.viewImpact')}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </Button>
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5">
              {verifiedStats.map(({ label, value, icon: Icon }) => (
                <div
                  key={label}
                  className="rounded-2xl border border-white/15 bg-white/5 p-6 flex flex-col justify-between min-h-[144px]"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-xs font-bold uppercase tracking-wider text-white/75">
                      {label}
                    </span>
                    <Icon className="h-5 w-5 text-[#F28C28] shrink-0" aria-hidden="true" />
                  </div>
                  <div className="mt-4 font-display text-4xl font-extrabold tabular-nums text-white">
                    {value}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 5. Featured Board-Approved Programs */}
      <section className="py-20 lg:py-24 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <SectionHeading
              kicker={t('home:featuredPrograms.kicker')}
              title={t('home:featuredPrograms.title')}
              subtitle={t('home:featuredPrograms.subtitle')}
            />
            <Button asChild variant="outline" className="shrink-0 rounded-lg">
              <Link to="/programs">{t('home:featuredPrograms.viewAll')}</Link>
            </Button>
          </div>

          {spotlightProgram && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center rounded-2xl border border-[#D8E2DC] bg-[#F7F8F4] p-6 sm:p-8 lg:p-10">
              <div className="lg:col-span-6 space-y-5">
                <div className="flex items-center gap-2 text-xs font-bold text-[#174B3A]">
                  <CheckCircle2 className="h-4 w-4 text-[#F28C28]" aria-hidden="true" />
                  <span>{t('home:featuredPrograms.spotlightLabel')}</span>
                </div>
                <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-[#222C29] leading-tight">
                  {getLocalizedText(spotlightProgram.title, lang)}
                </h3>
                <p className="text-base text-[#4D5B56] leading-relaxed">
                  {getLocalizedText(spotlightProgram.summary, lang)}
                </p>
                <div className="text-xs text-[#4D5B56] flex flex-wrap gap-2">
                  <span>{t(`programs:programs.categories.${spotlightProgram.category}`)}</span>
                  <span aria-hidden="true">·</span>
                  <span>{getLocalizedText(spotlightProgram.schedule, lang)}</span>
                </div>
                <div className="pt-1">
                  <Button asChild variant="accent" size="lg" className="rounded-lg">
                    <Link to={`/programs/${spotlightProgram.slug}`}>
                      <span>{t('common:viewDetails')}</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </Button>
                </div>
              </div>

              <div className="lg:col-span-6">
                <div className="aspect-[4/3] rounded-2xl overflow-hidden border border-[#D8E2DC] bg-[#DCE9E1]">
                  <ResponsiveImage
                    src={spotlightProgram.imageUrl || TECH_IMG}
                    alt={getLocalizedText(spotlightProgram.title, lang)}
                    fallbackTitle={getLocalizedText(spotlightProgram.title, lang)}
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            </div>
          )}

          {secondaryPrograms.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {secondaryPrograms.map((program) => (
                <ProgramCard key={program.id} program={program} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 6. Ways to Get Involved — 4-Column Interactive Cards */}
      <section className="py-20 lg:py-24 bg-[#F7F8F4] border-y border-[#D8E2DC]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            align="center"
            kicker={t('home:waysToEngage.kicker')}
            title={t('home:waysToEngage.title')}
            subtitle={t('home:waysToEngage.subtitle')}
            className="mb-12"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {engagementWays.map(({ key, icon: Icon, accentBg }) => (
              <Link
                key={key}
                to={`/get-involved?track=${key}`}
                className="group rounded-2xl border border-[#D8E2DC] bg-white p-6 flex items-start gap-4 transition-colors hover:border-[#174B3A]"
              >
                <div
                  className={`h-12 w-12 rounded-xl flex items-center justify-center shrink-0 ${accentBg}`}
                >
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="font-display text-base font-extrabold text-[#222C29] group-hover:text-[#174B3A] transition-colors">
                    {t(`home:waysToEngage.items.${key}.title`)}
                  </h3>
                  <p className="mt-1.5 text-xs sm:text-sm text-[#4D5B56] leading-relaxed">
                    {t(`home:waysToEngage.items.${key}.description`)}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Voices & Youth Perspectives */}
      <section className="py-20 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            kicker={t('home:stories.kicker')}
            title={t('home:stories.title')}
            subtitle={t('home:stories.subtitle')}
            className="mb-10"
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {defaultQuotes.map((item, idx) => (
              <TestimonialCard
                key={idx}
                quote={item.quote}
                name={item.name}
                role={item.role}
                context={item.context}
              />
            ))}
          </div>

          <p className="mt-4 text-xs text-[#4D5B56]">{t('home:stories.consentNote')}</p>
        </div>
      </section>

      {/* 8. Current Opportunities */}
      <section className="py-20 lg:py-24 bg-[#F7F8F4] border-y border-[#D8E2DC]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <SectionHeading
              kicker={t('home:opportunitiesSection.kicker')}
              title={t('home:opportunitiesSection.title')}
              subtitle={t('home:opportunitiesSection.subtitle')}
            />
            <Button asChild variant="outline" className="shrink-0 rounded-lg">
              <Link to="/opportunities">{t('home:opportunitiesSection.viewAll')}</Link>
            </Button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {openOpportunities.map((opp) => (
              <OpportunityCard key={opp.id} opportunity={opp} />
            ))}
          </div>
        </div>
      </section>

      {/* 9. Dedicated Partnerships & Collaboration Ecosystem */}
      <section id="partnerships" className="py-20 lg:py-24 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <SectionHeading
              kicker={t('home:partnerships.kicker')}
              title={t('home:partnerships.title')}
              subtitle={t('home:partnerships.subtitle')}
            />
            <Button asChild variant="accent" className="shrink-0 rounded-lg">
              <Link to="/get-involved?track=partner">
                <span>{t('home:partnerships.partnerCta')}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {partners.map((partner) => (
              <PartnerLogo key={partner.id} partner={partner} />
            ))}
          </div>

          <div className="rounded-2xl bg-[#174B3A] text-white p-8 sm:p-10 lg:p-12">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
              <div className="lg:col-span-5 space-y-4">
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#F28C28]">
                  {t('home:partnerships.kicker')}
                </p>
                <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-white leading-tight">
                  {t('home:partnerships.collaborationTitle')}
                </h3>
                <p className="text-sm sm:text-base text-white/85 leading-relaxed">
                  {t('home:partnerships.collaborationSubtitle')}
                </p>
                <div className="pt-2 flex flex-wrap gap-3">
                  <Button asChild variant="accent" className="rounded-lg">
                    <Link to="/get-involved?track=partner">
                      <span>{t('home:partnerships.partnerCta')}</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </Button>
                  <Button
                    asChild
                    variant="outline"
                    className="rounded-lg border-white/50 text-white hover:bg-white/15 hover:text-white"
                  >
                    <Link to="/contact">{t('home:partnerships.inquireCta')}</Link>
                  </Button>
                </div>
              </div>

              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {partnershipTracks.map((track, idx) => (
                  <div
                    key={track.title}
                    className="rounded-xl border border-white/15 bg-white/5 p-5 flex flex-col justify-between"
                  >
                    <div>
                      <span className="font-display text-xs font-extrabold tracking-[0.14em] tabular-nums text-[#F28C28]">
                        0{idx + 1}
                      </span>
                      <h4 className="mt-2 font-display text-base font-extrabold text-white">
                        {track.title}
                      </h4>
                      <p className="mt-1.5 text-xs sm:text-sm text-white/80 leading-relaxed">
                        {track.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 10. Taskforce Team & Operational Leadership */}
      <section id="team" className="py-20 lg:py-24 bg-[#F7F8F4] border-y border-[#D8E2DC] scroll-mt-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-7 space-y-6">
              <SectionHeading
                kicker={t('home:team.kicker')}
                title={t('home:team.title')}
                subtitle={t('home:team.subtitle')}
              />
              <div className="flex flex-wrap gap-3">
                <Button asChild variant="accent" size="lg" className="rounded-lg">
                  <Link to="/get-involved?track=mentor">
                    <span>{t('home:team.joinCta')}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </Button>
                <Button asChild variant="outline" size="lg" className="rounded-lg">
                  <Link to="/about#team">{t('home:team.viewAll')}</Link>
                </Button>
              </div>
            </div>

            <div className="lg:col-span-5 space-y-2.5">
              <div className="aspect-[16/10] rounded-2xl overflow-hidden border border-[#D8E2DC] bg-[#DCE9E1]">
                <ResponsiveImage
                  src={COMMUNITY_IMG}
                  alt={t('home:team.title')}
                  fallbackTitle={t('home:team.kicker')}
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
              </div>
              <p className="text-xs text-[#4D5B56] italic">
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
                surface="white"
                actionLabel={t('about:team.reachDeskLink')}
              />
            ))}
          </div>

          {publicMembers.length > 0 && (
            <div className="pt-4">
              <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#174B3A] mb-4">
                {t('about:team.optedInTitle')}
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {publicMembers.map((member) => (
                  <OptedInMemberCard key={member.id} member={member} surface="white" />
                ))}
              </div>
            </div>
          )}

          <p className="text-xs text-[#4D5B56]">{t('about:team.privacyNotice')}</p>
        </div>
      </section>

      {/* 11. News & Announcements */}
      <section className="py-20 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <SectionHeading
              kicker={t('home:newsSection.kicker')}
              title={t('home:newsSection.title')}
              subtitle={t('home:newsSection.subtitle')}
            />
            <Button asChild variant="outline" className="shrink-0 rounded-lg">
              <Link to="/news">{t('home:newsSection.viewAll')}</Link>
            </Button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {latestNews.map((article) => (
              <NewsCard key={article.id} article={article} />
            ))}
          </div>
        </div>
      </section>

      {/* 10. Full-Bleed Community CTA Banner */}
      <CTASection
        kicker={t('home:membershipCta.kicker')}
        title={t('home:membershipCta.title')}
        description={t('home:membershipCta.description')}
        primaryLabel={t('home:membershipCta.primaryBtn')}
        primaryTo="/get-involved"
        secondaryLabel={t('home:membershipCta.secondaryBtn')}
        secondaryTo="/member"
      />
    </div>
  );
}
