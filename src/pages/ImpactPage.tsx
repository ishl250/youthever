import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ArrowRight,
  Award,
  BriefcaseBusiness,
  CheckCircle2,
  Database,
  FileText,
  GraduationCap,
  HeartHandshake,
  Lightbulb,
  Layers,
  MapPin,
  Phone,
  ShieldCheck,
} from 'lucide-react';
import { PageHero } from '@/src/components/sections/PageHero';
import { SectionHeading } from '@/src/components/sections/SectionHeading';
import { CTASection } from '@/src/components/sections/CTASection';
import { TestimonialCard } from '@/src/components/cards/TestimonialCard';
import { ResponsiveImage } from '@/src/components/ui/ResponsiveImage';
import { Button } from '@/src/components/ui/button';
import { usePublicBootstrap } from '@/src/hooks/useFoundationData';
import { useDocumentMeta } from '@/src/hooks/useDocumentMeta';
import {
  buildImpactShowcaseItems,
  filterApprovedPublicPrograms,
  getLocalizedText,
} from '@/src/utils/cmsHelpers';
import { formatNumber } from '@/src/utils/format';
import type { Language, PillarId } from '@/src/types/foundation';

const COMMUNITY_HERO_IMG = '/src/assets/images/community_impact_rwanda_1795455207207.jpg';
const PORTRAIT_BADGE_IMG = '/src/assets/images/leadership_workshop_rwanda_1795455207600.jpg';
const AVATAR_THUMB_IMG = '/src/assets/images/hero_rwandan_youth_library_1795455207752.jpg';
const IMPACT_PILLARS: PillarId[] = [
  'youth-database',
  'youth-development',
  'leadership',
  'investment',
  'achievements',
];
const ROADMAP_ICONS = [Database, HeartHandshake, ShieldCheck, Lightbulb, Award] as const;

export function ImpactPage() {
  const { t, i18n } = useTranslation(['impact', 'navigation', 'programs', 'home', 'common']);
  const lang = (i18n.language === 'rw' ? 'rw' : 'en') as Language;
  const { data } = usePublicBootstrap();
  const impactPage = data?.pages.find(
    (page) => page.slug === 'impact' && page.status === 'published'
  );
  const localizedImpactText = (value: { en: string; rw: string } | undefined) =>
    value?.[lang]?.trim() || '';
  const impactStory = localizedImpactText(impactPage?.body);

  useDocumentMeta({
    title: localizedImpactText(impactPage?.title) || t('navigation:impact'),
    description:
      localizedImpactText(impactPage?.seoDescription) ||
      localizedImpactText(impactPage?.subtitle) ||
      t('impact:subtitle'),
  });

  const stats = data?.stats;
  const projects = data?.projects || [];
  const programs = data?.programs || [];
  const media = data?.media || [];
  const publicMembers = data?.publicMembers || [];
  const showcaseItems = buildImpactShowcaseItems(projects, programs, 6);
  const approvedPrograms = filterApprovedPublicPrograms(programs, 'all');
  const roadmapItems = IMPACT_PILLARS.map((pillarId, index) => ({
    pillarId,
    icon: ROADMAP_ICONS[index],
    recordCount:
      projects.filter((project) => project.verified && project.pillarId === pillarId).length +
      approvedPrograms.filter((program) => program.pillarId === pillarId).length,
  }));

  const annualReports = t('impact:annualReports', { returnObjects: true }) as Array<{
    year: string;
    title: string;
    status: string;
    summary: string;
  }>;
  const defaultQuotes = t('home:stories.defaultQuotes', { returnObjects: true }) as Array<{
    quote: string;
    name: string;
    role: string;
    context: string;
  }>;

  const totalVerifiedRecords =
    (stats?.verifiedProjectsCount || projects.filter((p) => p.verified).length) +
    ((stats?.approvedActiveProgramsCount || 0) + (stats?.approvedUpcomingProgramsCount || 0) ||
      showcaseItems.filter((s) => s.kind === 'program').length);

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

  const chartData = [
    {
      name: t('impact:chartSeries.approvedPrograms'),
      count: (stats?.approvedActiveProgramsCount || 0) + (stats?.approvedUpcomingProgramsCount || 0),
    },
    {
      name: t('impact:chartSeries.verifiedProjects'),
      count: stats?.verifiedProjectsCount || 0,
    },
    {
      name: t('impact:chartSeries.publishedNews'),
      count: stats?.publishedNewsCount || 0,
    },
    {
      name: t('impact:chartSeries.openOpportunities'),
      count: stats?.openOpportunitiesCount || 0,
    },
  ];

  return (
    <div>
      <PageHero
        kicker={t('impact:kicker')}
        title={localizedImpactText(impactPage?.title) || t('impact:title')}
        subtitle={localizedImpactText(impactPage?.subtitle) || t('impact:subtitle')}
        backgroundImage={impactPage?.imageUrl || COMMUNITY_HERO_IMG}
        breadcrumbs={[{ label: t('navigation:impact') }]}
      />

      {/* Elora-Style Documented Impact Showcase Band (Asymmetric Header + Floating-Card 3x2 Grid + Contact Strip) */}
      <section className="py-16 lg:py-24 bg-[#F6F8F5]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
          {/* 3-Column Editorial Header Row */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-4 space-y-2">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#15803D]">
                {t('impact:showcase.kicker')}
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#0B100D] leading-[1.1] tracking-tight text-balance">
                {t('impact:showcase.title')}
              </h2>
            </div>

            <div className="lg:col-span-5 pt-4 lg:pt-0">
              <div className="relative rounded-2xl bg-[#174B3A] text-white px-5 py-4 flex items-center gap-5">
                <div className="-mt-9 w-24 h-28 rounded-xl overflow-hidden border-2 border-[#F6F8F5] bg-[#0E3628] shrink-0">
                  <ResponsiveImage
                    src={PORTRAIT_BADGE_IMG}
                    alt={t('impact:showcase.badgeLabel')}
                    fallbackTitle={t('impact:showcase.badgeLabel')}
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-baseline gap-2">
                    <span className="font-display text-2xl sm:text-3xl font-extrabold tabular-nums text-white">
                      {formatNumber(totalVerifiedRecords, lang)}
                    </span>
                    <span className="font-display text-sm sm:text-base font-bold text-[#16A34A]">
                      {t('impact:showcase.badgeLabel')}
                    </span>
                  </div>
                  <p className="mt-1 text-xs sm:text-sm text-white/85 leading-snug">
                    {t('impact:showcase.badgeSubtext')}
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-3 space-y-3">
              <p className="text-sm text-[#4B5A52] leading-relaxed">
                <span className="whitespace-pre-line">
                  {impactStory || t('impact:showcase.blurb')}
                </span>
              </p>
              <Link
                to="/programs"
                className="inline-flex items-center gap-2 text-sm font-bold text-[#15803D] hover:text-[#174B3A] transition-colors"
              >
                <span>{t('impact:showcase.viewAllLink')}</span>
                <span
                  aria-hidden="true"
                  className="h-5 w-5 rounded-full bg-[#16A34A] text-[#0B100D] inline-flex items-center justify-center"
                >
                  <ArrowRight className="h-3 w-3" />
                </span>
              </Link>
            </div>
          </div>

          {/* 3x2 Rounded Documentary Photo Cards With Bottom-Left Floating White Card */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {showcaseItems.map((item) => {
              const titleText = getLocalizedText(item.title, lang);
              const altText = getLocalizedText(item.imageAlt, lang) || titleText;
              const tagLabel =
                item.kind === 'project'
                  ? t('impact:showcase.projectTag')
                  : t('impact:showcase.programTag');

              const cardInner = (
                <>
                  <ResponsiveImage
                    src={item.imageUrl}
                    alt={altText}
                    fallbackTitle={titleText}
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#0B100D]/45 via-transparent to-transparent"
                  />

                  <div className="absolute bottom-3.5 left-3.5 right-6 rounded-xl bg-white p-3.5 sm:p-4 shadow-sm transition-transform duration-200 group-hover:-translate-y-0.5 flex items-stretch gap-3.5">
                    <div className="rounded-lg bg-[#174B3A] text-white min-w-[54px] px-2 py-2 flex flex-col items-center justify-center shrink-0">
                      <span className="font-display text-lg font-extrabold leading-none tabular-nums">
                        {item.badgeTop}
                      </span>
                      <span className="text-[9px] font-bold uppercase tracking-wider text-white/80 mt-1">
                        {tagLabel}
                      </span>
                    </div>

                    <div className="min-w-0 flex-1 flex flex-col justify-between gap-1.5">
                      <h3 className="font-display text-sm sm:text-base font-extrabold text-[#0B100D] leading-snug line-clamp-2 group-hover:text-[#174B3A] transition-colors">
                        {titleText}
                      </h3>
                      <div className="flex items-center gap-1.5 text-xs text-[#4B5A52] min-w-0">
                        <MapPin className="h-3.5 w-3.5 text-[#16A34A] shrink-0" aria-hidden="true" />
                        <span className="truncate">{item.location}</span>
                      </div>
                    </div>
                  </div>
                </>
              );

              if (item.to.startsWith('#')) {
                return (
                  <a
                    key={item.id}
                    href={item.to}
                    className="group relative block rounded-2xl overflow-hidden border border-[#DDE7E0] bg-[#E3EFE7] aspect-[4/3] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#174B3A]"
                  >
                    {cardInner}
                  </a>
                );
              }

              return (
                <Link
                  key={item.id}
                  to={item.to}
                  className="group relative block rounded-2xl overflow-hidden border border-[#DDE7E0] bg-[#E3EFE7] aspect-[4/3] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#174B3A]"
                >
                  {cardInner}
                </Link>
              );
            })}
          </div>

          {/* Bottom Centered Contact Strip */}
          <div className="flex flex-wrap items-center justify-center gap-3 text-sm pt-2">
            <div className="flex items-center shrink-0">
              <img
                src={AVATAR_THUMB_IMG}
                alt=""
                aria-hidden="true"
                referrerPolicy="no-referrer"
                className="h-8 w-8 rounded-full object-cover border-2 border-white"
              />
              <span
                aria-hidden="true"
                className="-ml-2 h-8 w-8 rounded-full bg-[#16A34A] text-[#0B100D] flex items-center justify-center border-2 border-[#F6F8F5]"
              >
                <Phone className="h-3.5 w-3.5" />
              </span>
            </div>
            <span className="font-medium text-[#0B100D]">
              {t('impact:showcase.contactPrompt')}
            </span>
            <Link
              to="/contact"
              className="inline-flex items-center gap-1.5 font-bold text-[#15803D] hover:text-[#174B3A] transition-colors"
            >
              <span>{t('impact:showcase.contactCta')}</span>
              <span
                aria-hidden="true"
                className="h-5 w-5 rounded-full bg-[#16A34A] text-[#0B100D] inline-flex items-center justify-center"
              >
                <ArrowRight className="h-3 w-3" />
              </span>
            </Link>
          </div>
        </div>
      </section>

      <section className="overflow-hidden border-b border-[#DDE7E0] bg-white py-16 lg:py-20">
        <div className="mx-auto max-w-7xl space-y-9 px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <p className="mb-2 text-xs font-bold uppercase tracking-[0.16em] text-[#15803D]">
                {t('impact:roadmap.kicker')}
              </p>
              <h2 className="font-display text-3xl font-extrabold leading-tight tracking-tight text-[#0B100D] sm:text-4xl">
                {t('impact:roadmap.title')}
              </h2>
              <p className="mt-3 max-w-2xl text-sm leading-7 text-[#4B5A52] sm:text-base">
                {t('impact:roadmap.description')}
              </p>
            </div>
            <p className="inline-flex w-fit items-center gap-2 rounded-full border border-[#DDE7E0] bg-[#F6F8F5] px-4 py-2 text-xs font-bold text-[#174B3A]">
              <CheckCircle2 className="h-4 w-4 text-[#14814A]" aria-hidden="true" />
              {t('impact:roadmap.scrollHint')}
            </p>
          </div>

          <div className="impact-roadmap" aria-label={t('impact:roadmap.title')}>
            <div className="impact-roadmap-line" aria-hidden="true" />
            {roadmapItems.map(({ pillarId, icon: Icon, recordCount }, index) => (
              <article
                key={pillarId}
                className="impact-roadmap-card"
                style={{ animationDelay: `${index * 110}ms` }}
              >
                <div className="impact-roadmap-marker">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <div className="impact-roadmap-content">
                  <p className="text-[10px] font-extrabold uppercase tracking-[0.15em] text-[#15803D]">
                    {t('impact:roadmap.phaseLabel', {
                      number: formatNumber(index + 1, lang),
                    })}
                  </p>
                  <h3 className="mt-2 font-display text-lg font-bold leading-snug text-[#174B3A]">
                    {t(`navigation:pillars.${pillarId}`)}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-[#4B5A52]">
                    {t(`programs:pillars.${pillarId}.summary`)}
                  </p>
                  <div className="mt-5 flex items-center gap-2 border-t border-[#E6EDE8] pt-4 text-xs font-semibold text-[#4B5A52]">
                    <span className="font-display text-xl font-extrabold tabular-nums text-[#174B3A]">
                      {formatNumber(recordCount, lang)}
                    </span>
                    <span>{t('impact:roadmap.recordCount')}</span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Deep Forest-Green Transparency Commitment & Live Registry Breakdown */}
      <section className="py-16 lg:py-24 bg-[#174B3A] text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-5 space-y-5">
              <SectionHeading
                tone="dark"
                kicker={t('common:verifiedBadge')}
                title={t('impact:overview.title')}
                subtitle={t('impact:overview.description')}
              />
              <p className="flex items-start gap-2.5 text-xs text-white/80 leading-relaxed">
                <CheckCircle2 className="h-4 w-4 text-[#16A34A] shrink-0 mt-0.5" aria-hidden="true" />
                <span>{t('home:impactSection.transparencyNote')}</span>
              </p>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5">
              {verifiedStats.map(({ label, value, icon: Icon }) => (
                <div
                  key={label}
                  className="rounded-2xl border border-white/15 bg-white/5 p-6 flex flex-col justify-between min-h-[140px]"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-xs font-bold uppercase tracking-wider text-white/75">
                      {label}
                    </span>
                    <Icon className="h-5 w-5 text-[#16A34A] shrink-0" aria-hidden="true" />
                  </div>
                  <div className="mt-4 font-display text-4xl font-extrabold tabular-nums text-white">
                    {value}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-[#DDE7E0] bg-white text-[#0B100D] p-6 sm:p-8">
            <div className="mb-6">
              <h3 className="font-display text-xl font-extrabold text-[#0B100D]">
                {t('impact:chartTitle')}
              </h3>
              <p className="text-xs sm:text-sm text-[#4B5A52] mt-1">{t('impact:chartSubtitle')}</p>
            </div>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 8, right: 16, left: 0, bottom: 8 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5ECE7" />
                  <XAxis dataKey="name" tick={{ fill: '#4B5A52', fontSize: 12 }} />
                  <YAxis allowDecimals={false} tick={{ fill: '#4B5A52', fontSize: 12 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      borderColor: '#DDE7E0',
                      borderRadius: '10px',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="count" fill="#174B3A" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </section>

      {/* Documented & Completed Projects */}
      <section id="verified-projects" className="py-16 lg:py-24 bg-white border-b border-[#DDE7E0]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            kicker={t('common:verifiedBadge')}
            title={t('impact:sections.completedProjects')}
            className="mb-10"
          />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {projects.map((proj) => (
              <article
                key={proj.id}
                id={`proj-${proj.id}`}
                className="rounded-2xl border border-[#DDE7E0] bg-[#F6F8F5] overflow-hidden flex flex-col scroll-mt-24"
              >
                <div className="aspect-[16/9] bg-[#E3EFE7]">
                  <ResponsiveImage
                    src={proj.imageUrl}
                    alt={getLocalizedText(proj.imageCaption, lang)}
                    fallbackTitle={getLocalizedText(proj.title, lang)}
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-7 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2.5">
                    <div className="flex flex-wrap items-center gap-x-2 text-xs text-[#4B5A52]">
                      <span className="font-bold uppercase tracking-wider text-[#15803D]">
                        {proj.status === 'completed'
                          ? t('common:statusCompleted')
                          : proj.status === 'in_progress'
                            ? t('common:statusInProgress')
                            : t('common:statusPlanned')}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums font-medium text-[#174B3A]">{proj.year}</span>
                      <span aria-hidden="true">·</span>
                      <span>{proj.location}</span>
                    </div>
                    <h3 className="font-display text-xl font-extrabold text-[#0B100D] leading-snug">
                      {getLocalizedText(proj.title, lang)}
                    </h3>
                    <p className="text-sm text-[#4B5A52] leading-relaxed">
                      {getLocalizedText(proj.summary, lang)}
                    </p>
                  </div>
                  <p className="text-sm font-semibold text-[#174B3A] pt-4 border-t border-[#DDE7E0]">
                    {getLocalizedText(proj.outcomes, lang)}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Member Voices & Opt-In Public Profiles */}
      <section className="py-16 lg:py-20 bg-[#F6F8F5]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
          <div>
            <SectionHeading
              kicker={t('home:stories.kicker')}
              title={t('impact:sections.stories')}
              subtitle={t('home:stories.consentNote')}
              className="mb-8"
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
          </div>

          {publicMembers.length > 0 && (
            <div className="pt-8 border-t border-[#DDE7E0]">
              <h3 className="font-display text-xl font-extrabold text-[#0B100D] mb-5">
                {t('impact:sections.achievements')}
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {publicMembers.map((m) => (
                  <div key={m.id} className="rounded-2xl border border-[#DDE7E0] bg-white p-6">
                    <div className="font-display font-extrabold text-[#174B3A]">{m.fullName}</div>
                    <div className="text-xs text-[#4B5A52] mt-0.5">
                      {m.headline} · {m.district}
                    </div>
                    {m.skills && m.skills.length > 0 && (
                      <p className="mt-3 text-xs text-[#0B100D]">{m.skills.join(' · ')}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Annual Reports & Documentary Gallery Preview */}
      <section className="py-16 lg:py-24 bg-white border-t border-[#DDE7E0]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-16">
          <div>
            <SectionHeading title={t('impact:sections.reports')} className="mb-6" />
            <div className="space-y-4">
              {annualReports.map((rep, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl border border-[#DDE7E0] bg-[#F6F8F5] p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="flex items-start gap-4">
                    <div className="h-11 w-11 rounded-xl bg-[#F1F6F2] text-[#174B3A] flex items-center justify-center shrink-0">
                      <FileText className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div>
                      <div className="text-xs font-bold uppercase tracking-wider text-[#15803D] mb-1">
                        {rep.year} · {rep.status}
                      </div>
                      <h3 className="font-display text-lg font-extrabold text-[#0B100D]">
                        {rep.title}
                      </h3>
                      <p className="text-sm text-[#4B5A52] mt-1 leading-relaxed">{rep.summary}</p>
                    </div>
                  </div>
                </div>
              ))}
              <p className="text-xs text-[#4B5A52]">{t('impact:reportsEmpty')}</p>
            </div>
          </div>

          <div>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
              <SectionHeading
                kicker={t('impact:galleryPage.kicker')}
                title={t('impact:sections.gallery')}
                subtitle={t('common:representativePhotoNote')}
              />
              <Button asChild variant="accent" size="lg" className="shrink-0 rounded-lg">
                <Link to="/gallery">
                  <span>{t('impact:sections.exploreGallery')}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {media.slice(0, 3).map((asset) => (
                <Link
                  key={asset.id}
                  to="/gallery"
                  className="group rounded-2xl border border-[#DDE7E0] bg-[#F6F8F5] overflow-hidden transition-colors hover:border-[#174B3A]"
                >
                  <div className="aspect-[4/3] bg-[#E3EFE7] overflow-hidden">
                    <ResponsiveImage
                      src={asset.url}
                      alt={getLocalizedText(asset.altText, lang)}
                      fallbackTitle={asset.title}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="p-4 text-xs text-[#4B5A52] leading-relaxed">
                    {getLocalizedText(asset.caption, lang)}
                  </div>
                </Link>
              ))}
            </div>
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
