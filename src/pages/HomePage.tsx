import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  BriefcaseBusiness,
  CheckCircle2,
  Compass,
  GraduationCap,
  Handshake,
  HeartHandshake,
  Layers,
  Target,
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
  const { t, i18n } = useTranslation(['home', 'common', 'programs', 'navigation', 'about', 'forms']);
  const lang = (i18n.language === 'rw' ? 'rw' : 'en') as Language;
  const { data } = usePublicBootstrap();
  const homeHeroPage = data?.pages.find(
    (page) => page.slug === 'home-hero' && page.status === 'published'
  );

  useDocumentMeta({
    title: getLocalizedText(homeHeroPage?.title, lang) || t('common:brandName'),
    description:
      getLocalizedText(homeHeroPage?.seoDescription, lang) ||
      getLocalizedText(homeHeroPage?.subtitle, lang) ||
      t('home:hero.description'),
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
  const defaultQuotes = t('home:stories.defaultQuotes', { returnObjects: true }) as Array<{
    quote: string;
    name: string;
    role: string;
    context: string;
  }>;

  const stats = data?.stats;

  const engagementWays = [
    { key: 'member', icon: UserPlus, accent: 'green' },
    { key: 'mentor', icon: Users, accent: 'black' },
    { key: 'volunteer', icon: HeartHandshake, accent: 'green' },
    { key: 'partner', icon: Handshake, accent: 'black' },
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
    <div className="bg-white">
      <HeroShowcase pageContent={homeHeroPage} />

      {/* Attendance quick-action strip */}
      <section className="bg-white px-4 pt-10 md:px-8">
        <div className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-4 rounded-2xl bg-[#0B100D] px-6 py-5 text-center text-white sm:flex-row sm:text-left">
          <p className="text-sm font-medium text-white/90">{t('forms:attendance.kicker')}</p>
          <Button asChild variant="accent" className="shrink-0">
            <Link to="/attendance">
              {t('forms:attendance.submit')}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </Button>
        </div>
      </section>

      {/* About / intro — Ingazi "Get started" rhythm */}
      <section className="page-section bg-white">
        <div className="page-shell">
          <SectionHeading
            align="center"
            kicker={t('home:whoWeAre.kicker')}
            title={t('home:whoWeAre.title')}
            subtitle={t('home:whoWeAre.paragraph1')}
            className="mb-12 max-w-3xl"
          />

          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-2 lg:gap-16">
            <div className="relative mx-auto w-full max-w-lg">
              <div className="dot-pattern absolute -left-6 -top-6 hidden h-28 w-28 rounded-2xl sm:block" />
              <div className="relative overflow-hidden rounded-2xl bg-[#E3EFE7]">
                <ResponsiveImage
                  src={LEADERSHIP_IMG}
                  alt={t('home:whoWeAre.title')}
                  fallbackTitle={t('home:whoWeAre.kicker')}
                  loading="lazy"
                  className="aspect-[4/5] w-full object-cover"
                />
              </div>
              <div className="absolute -bottom-8 left-4 w-[58%] overflow-hidden rounded-2xl border-4 border-white bg-[#E3EFE7] shadow-xl sm:left-8">
                <ResponsiveImage
                  src={ENTREPRENEURS_IMG}
                  alt={t('home:visionMission.title')}
                  fallbackTitle={t('home:visionMission.kicker')}
                  loading="lazy"
                  className="aspect-[4/3] w-full object-cover"
                />
              </div>
              <div className="absolute -right-3 top-6 rounded-2xl bg-[#174B3A] px-4 py-3 text-white shadow-lg sm:-right-6">
                <div className="font-display text-sm font-semibold leading-tight">
                  {t('home:whoWeAre.overlayPrimary')}
                </div>
                <div className="mt-0.5 text-[10px] text-white/75">
                  {t('home:whoWeAre.overlaySecondary')}
                </div>
              </div>
            </div>

            <div className="pt-8 lg:pt-0">
              <p className="text-base leading-relaxed text-[#4B5A52]">
                {t('home:whoWeAre.paragraph2')}
              </p>
              <blockquote className="mt-6 border-l-4 border-[#3DDC84] pl-4 font-display text-lg font-medium italic leading-snug text-[#174B3A]">
                “{t('home:whoWeAre.pullQuote')}”
              </blockquote>

              <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-2xl bg-[#F1F6F2] p-5">
                  <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#3DDC84] text-[#0B100D]">
                    <Compass className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="font-display text-sm font-semibold text-[#174B3A]">
                    {t('home:visionMission.visionTitle')}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#4B5A52] sm:text-sm">
                    {t('home:visionMission.visionText')}
                  </p>
                </div>
                <div className="rounded-2xl bg-[#F1F6F2] p-5">
                  <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#174B3A] text-[#3DDC84]">
                    <Target className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="font-display text-sm font-semibold text-[#174B3A]">
                    {t('home:visionMission.missionTitle')}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#4B5A52] sm:text-sm">
                    {t('home:visionMission.missionText')}
                  </p>
                </div>
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-4">
                <Button asChild variant="accent" size="lg">
                  <Link to="/about">
                    <span>{t('home:whoWeAre.cta')}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </Button>
                <p className="text-xs italic text-[#5C6B63]">
                  {t('common:representativePhotoNote')}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-16 flex justify-center">
            <Link
              to="/get-involved"
              className="inline-flex flex-wrap items-center justify-center gap-3 rounded-full bg-[#174B3A] px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-[#0E3628]"
            >
              <span>{t('home:whoWeAre.bridgeBanner')}</span>
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#3DDC84]">
                <span>{t('home:whoWeAre.bridgeCta')}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </span>
            </Link>
          </div>
        </div>
      </section>

      {/* Pillars — Ingazi "Essential courses" rhythm */}
      <section className="page-section bg-[#F6F8F5]">
        <div className="page-shell">
          <div className="mb-10 flex items-end justify-between gap-6">
            <SectionHeading
              kicker={t('home:pillars.kicker')}
              title={t('home:pillars.title')}
              subtitle={t('home:pillars.subtitle')}
            />
            <Link
              to="/what-we-do"
              aria-label={t('home:pillars.exploreAll')}
              className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#E3EFE7] text-[#174B3A] transition-colors hover:bg-[#3DDC84] sm:inline-flex"
            >
              <ArrowUpRight className="h-5 w-5" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {PILLAR_ORDER.map((pillarId, idx) => (
              <PillarCard
                key={pillarId}
                pillarId={pillarId}
                index={idx}
                title={t(`programs:whatWeDo.pillars.${pillarId}.title`)}
                summary={t(`programs:whatWeDo.pillars.${pillarId}.summary`)}
                className={idx === 3 || idx === 4 ? 'sm:col-span-1 lg:col-span-1' : undefined}
              />
            ))}
          </div>

          <div className="mt-8 sm:hidden">
            <Link
              to="/what-we-do"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#15803D] hover:text-[#174B3A]"
            >
              <span>{t('home:pillars.exploreAll')}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* Verified impact */}
      <section className="relative overflow-hidden bg-[#174B3A] py-16 text-white md:py-20">
        <div aria-hidden="true" className="hero-pattern absolute inset-0 opacity-25" />
        <div className="page-shell relative px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <SectionHeading
                tone="dark"
                kicker={t('home:impactSection.kicker')}
                title={t('home:impactSection.title')}
                subtitle={t('home:impactSection.subtitle')}
              />
              <p className="mt-4 flex items-start gap-2.5 text-xs leading-relaxed text-white/70">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#86EFAC]" aria-hidden="true" />
                <span>{t('home:impactSection.transparencyNote')}</span>
              </p>
              <div className="mt-7">
                <Button asChild variant="accent" size="lg">
                  <Link to="/impact">
                    <span>{t('home:impactSection.viewImpact')}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7">
              {verifiedStats.map(({ label, value, icon: Icon }) => (
                <div
                  key={label}
                  className="flex min-h-[144px] flex-col justify-between rounded-2xl border border-white/15 bg-white/5 p-6"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-white/70">
                      {label}
                    </span>
                    <Icon className="h-5 w-5 shrink-0 text-[#86EFAC]" aria-hidden="true" />
                  </div>
                  <div className="mt-4 font-display text-4xl font-semibold tabular-nums text-white">
                    {value}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Featured programs */}
      <section className="page-section bg-white">
        <div className="page-shell space-y-10">
          <div className="flex items-end justify-between gap-6">
            <SectionHeading
              kicker={t('home:featuredPrograms.kicker')}
              title={t('home:featuredPrograms.title')}
              subtitle={t('home:featuredPrograms.subtitle')}
            />
            <Link
              to="/programs"
              aria-label={t('home:featuredPrograms.viewAll')}
              className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#E3EFE7] text-[#174B3A] transition-colors hover:bg-[#3DDC84] sm:inline-flex"
            >
              <ArrowUpRight className="h-5 w-5" aria-hidden="true" />
            </Link>
          </div>

          {spotlightProgram && (
            <div className="grid grid-cols-1 items-center gap-8 rounded-2xl bg-[#F1F6F2] p-6 sm:p-8 lg:grid-cols-12 lg:p-10">
              <div className="space-y-5 lg:col-span-6">
                <div className="inline-flex items-center gap-2 rounded-full bg-[#3DDC84] px-3 py-1 text-[11px] font-semibold text-[#0B100D]">
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t('home:featuredPrograms.spotlightLabel')}</span>
                </div>
                <h3 className="font-display text-2xl font-semibold leading-tight text-[#0B100D] sm:text-3xl">
                  {getLocalizedText(spotlightProgram.title, lang)}
                </h3>
                <p className="text-sm leading-relaxed text-[#4B5A52] sm:text-base">
                  {getLocalizedText(spotlightProgram.summary, lang)}
                </p>
                <div className="flex flex-wrap gap-2 text-xs text-[#4B5A52]">
                  <span>{t(`programs:programs.categories.${spotlightProgram.category}`)}</span>
                  <span aria-hidden="true">·</span>
                  <span>{getLocalizedText(spotlightProgram.schedule, lang)}</span>
                </div>
                <Button asChild variant="accent" size="lg">
                  <Link to={`/programs/${spotlightProgram.slug}`}>
                    <span>{t('common:viewDetails')}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </Button>
              </div>

              <div className="lg:col-span-6">
                <div className="aspect-[4/3] overflow-hidden rounded-2xl bg-[#E3EFE7]">
                  <ResponsiveImage
                    src={spotlightProgram.imageUrl || TECH_IMG}
                    alt={getLocalizedText(spotlightProgram.title, lang)}
                    fallbackTitle={getLocalizedText(spotlightProgram.title, lang)}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>
            </div>
          )}

          {secondaryPrograms.length > 0 && (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {secondaryPrograms.map((program) => (
                <ProgramCard key={program.id} program={program} />
              ))}
            </div>
          )}

          <div className="sm:hidden">
            <Button asChild variant="outline">
              <Link to="/programs">{t('home:featuredPrograms.viewAll')}</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Leadership / membership split — Ingazi instructor CTA rhythm */}
      <section className="page-section bg-[#F6F8F5]">
        <div className="page-shell grid grid-cols-1 items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <div className="relative mx-auto w-full max-w-sm">
            <div className="absolute inset-0 scale-105 rounded-full bg-[#3DDC84]/25" aria-hidden="true" />
            <div className="relative aspect-square overflow-hidden rounded-full border-[6px] border-white shadow-xl">
              <ResponsiveImage
                src={COMMUNITY_IMG}
                alt={t('home:team.title')}
                fallbackTitle={t('home:team.kicker')}
                loading="lazy"
                className="h-full w-full object-cover"
              />
            </div>
            <span
              aria-hidden="true"
              className="absolute -bottom-2 -right-2 inline-flex h-16 w-16 items-center justify-center rounded-full bg-[#174B3A] font-display text-sm font-semibold text-[#3DDC84] shadow-lg"
            >
              <img src="/yetf-logo.svg" alt="" className="h-11 w-11 rounded-lg" />
            </span>
          </div>

          <div>
            <SectionHeading
              kicker={t('home:membershipCta.kicker')}
              title={t('home:membershipCta.title')}
              subtitle={t('home:membershipCta.description')}
            />
            <div className="mt-7 flex flex-wrap gap-3">
              <Button
                asChild
                variant="accent"
                size="lg"
                className="h-auto min-h-12 max-w-full whitespace-normal px-4 py-3 text-center leading-snug sm:px-8 sm:py-0"
              >
                <Link to="/member?mode=register">
                  <span className="min-w-0">{t('home:membershipCta.primaryBtn')}</span>
                  <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link to="/contact">{t('navigation:contact')}</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Ways to engage */}
      <section className="page-section bg-white">
        <div className="page-shell">
          <SectionHeading
            align="center"
            kicker={t('home:waysToEngage.kicker')}
            title={t('home:waysToEngage.title')}
            subtitle={t('home:waysToEngage.subtitle')}
            className="mb-12"
          />

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {engagementWays.map(({ key, icon: Icon, accent }) => (
              <Link
                key={key}
                to={`/get-involved?track=${key}`}
                className="group flex items-start gap-4 rounded-2xl border border-[#E6EDE8] bg-white p-6 transition-all duration-200 hover:-translate-y-1 hover:border-[#174B3A] hover:shadow-lg"
              >
                <div
                  className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full ${
                    accent === 'green'
                      ? 'bg-[#3DDC84] text-[#0B100D]'
                      : 'bg-[#174B3A] text-[#3DDC84]'
                  }`}
                >
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="font-display text-base font-semibold text-[#0B100D] transition-colors group-hover:text-[#174B3A]">
                    {t(`home:waysToEngage.items.${key}.title`)}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#4B5A52] sm:text-sm">
                    {t(`home:waysToEngage.items.${key}.description`)}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="page-section bg-[#F6F8F5]">
        <div className="page-shell">
          <SectionHeading
            align="center"
            kicker={t('home:stories.kicker')}
            title={t('home:stories.title')}
            subtitle={t('home:stories.subtitle')}
            className="mb-10"
          />

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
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

          <p className="mt-4 text-center text-xs text-[#5C6B63]">{t('home:stories.consentNote')}</p>
        </div>
      </section>

      {/* Opportunities */}
      <section className="page-section bg-white">
        <div className="page-shell">
          <div className="mb-10 flex items-end justify-between gap-6">
            <SectionHeading
              kicker={t('home:opportunitiesSection.kicker')}
              title={t('home:opportunitiesSection.title')}
              subtitle={t('home:opportunitiesSection.subtitle')}
            />
            <Link
              to="/opportunities"
              aria-label={t('home:opportunitiesSection.viewAll')}
              className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#E3EFE7] text-[#174B3A] transition-colors hover:bg-[#3DDC84] sm:inline-flex"
            >
              <ArrowUpRight className="h-5 w-5" aria-hidden="true" />
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {openOpportunities.map((opp) => (
              <OpportunityCard key={opp.id} opportunity={opp} />
            ))}
          </div>
        </div>
      </section>

      {/* News */}
      <section className="page-section bg-[#F6F8F5]">
        <div className="page-shell">
          <div className="mb-10 flex items-end justify-between gap-6">
            <SectionHeading
              kicker={t('home:newsSection.kicker')}
              title={t('home:newsSection.title')}
              subtitle={t('home:newsSection.subtitle')}
            />
            <Link
              to="/news"
              aria-label={t('home:newsSection.viewAll')}
              className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#E3EFE7] text-[#174B3A] transition-colors hover:bg-[#3DDC84] sm:inline-flex"
            >
              <ArrowUpRight className="h-5 w-5" aria-hidden="true" />
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {latestNews.map((article) => (
              <NewsCard key={article.id} article={article} />
            ))}
          </div>
        </div>
      </section>

      {/* Partners */}
      <section id="partnerships" className="page-section bg-white">
        <div className="page-shell space-y-10">
          <SectionHeading
            align="center"
            kicker={t('home:partnerships.kicker')}
            title={t('home:partnerships.title')}
            subtitle={t('home:partnerships.subtitle')}
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {partners.length > 0 ? (
              partners.map((partner) => <PartnerLogo key={partner.id} partner={partner} />)
            ) : (
              <div
                role="status"
                className="col-span-full flex min-h-40 flex-col items-center justify-center rounded-2xl border border-dashed border-[#C9D8CE] bg-[#F6F8F5] p-8 text-center"
              >
                <span className="mb-3 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E3EFE7] text-[#174B3A]">
                  <Handshake className="h-6 w-6" aria-hidden="true" />
                </span>
                <h3 className="font-display text-lg font-semibold text-[#0B100D]">
                  {t('home:partnerships.emptyTitle')}
                </h3>
                <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#4B5A52]">
                  {t('home:partnerships.emptySubtitle')}
                </p>
                <Link
                  to="/get-involved?track=partner"
                  className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-full bg-[#174B3A] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0E3628] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#174B3A] focus-visible:ring-offset-2"
                >
                  <span>{t('home:partnerships.partnerCta')}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            )}
          </div>

          <div className="relative overflow-hidden rounded-2xl bg-[#174B3A] p-8 text-white sm:p-10 lg:p-12">
            <div aria-hidden="true" className="hero-pattern absolute inset-0 opacity-20" />
            <div className="relative grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-10">
              <div className="space-y-4 lg:col-span-5">
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#86EFAC]">
                  {t('home:partnerships.kicker')}
                </p>
                <h3 className="font-display text-2xl font-semibold leading-tight text-white sm:text-3xl">
                  {t('home:partnerships.collaborationTitle')}
                </h3>
                <p className="text-sm leading-relaxed text-white/80 sm:text-base">
                  {t('home:partnerships.collaborationSubtitle')}
                </p>
                <div className="flex flex-wrap gap-3 pt-2">
                  <Button asChild variant="accent">
                    <Link to="/get-involved?track=partner">
                      <span>{t('home:partnerships.partnerCta')}</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </Button>
                  <Button
                    asChild
                    variant="outline"
                    className="border-white/40 text-white hover:bg-white hover:text-[#174B3A]"
                  >
                    <Link to="/contact">{t('home:partnerships.inquireCta')}</Link>
                  </Button>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7">
                {partnershipTracks.map((track, idx) => (
                  <div
                    key={track.title}
                    className="flex flex-col justify-between rounded-2xl border border-white/15 bg-white/5 p-5"
                  >
                    <div>
                      <span className="font-display text-xs font-semibold tabular-nums text-[#3DDC84]">
                        0{idx + 1}
                      </span>
                      <h4 className="mt-2 font-display text-base font-semibold text-white">
                        {track.title}
                      </h4>
                      <p className="mt-1.5 text-xs leading-relaxed text-white/75 sm:text-sm">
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

      {/* Team */}
      <section id="team" className="page-section scroll-mt-20 bg-[#F6F8F5]">
        <div className="page-shell space-y-10">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="space-y-6 lg:col-span-7">
              <SectionHeading
                kicker={t('home:team.kicker')}
                title={t('home:team.title')}
                subtitle={t('home:team.subtitle')}
              />
              <div className="flex flex-wrap gap-3">
                <Button asChild variant="accent" size="lg">
                  <Link to="/get-involved?track=mentor">
                    <span>{t('home:team.joinCta')}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </Button>
                <Button asChild variant="outline" size="lg">
                  <Link to="/about#team">{t('home:team.viewAll')}</Link>
                </Button>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="aspect-[16/10] overflow-hidden rounded-2xl border border-[#E6EDE8] bg-[#E3EFE7]">
                <ResponsiveImage
                  src={COMMUNITY_IMG}
                  alt={t('home:team.title')}
                  fallbackTitle={t('home:team.kicker')}
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              </div>
              <p className="mt-2 text-xs italic text-[#5C6B63]">
                {t('common:representativePhotoNote')}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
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
              <p className="mb-4 text-xs font-semibold uppercase tracking-[0.12em] text-[#15803D]">
                {t('about:team.optedInTitle')}
              </p>
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                {publicMembers.map((member) => (
                  <OptedInMemberCard key={member.id} member={member} surface="white" />
                ))}
              </div>
            </div>
          )}

          <p className="text-xs text-[#5C6B63]">{t('about:team.privacyNotice')}</p>
        </div>
      </section>

      <CTASection
        kicker={t('home:membershipCta.kicker')}
        title={t('home:membershipCta.title')}
        description={t('home:membershipCta.description')}
        primaryLabel={t('home:membershipCta.primaryBtn')}
        primaryTo="/member?mode=register"
        secondaryLabel={t('home:membershipCta.secondaryBtn')}
        secondaryTo="/member"
      />
    </div>
  );
}
