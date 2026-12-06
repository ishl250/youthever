import type {
  Language,
  LocalizedText,
  MediaAsset,
  MemberProfile,
  MemberVisibility,
  NewsArticle,
  NewsCategory,
  Opportunity,
  OpportunityCategory,
  Program,
  ProgramCategory,
  Project,
} from '../types/foundation';

export interface ImpactShowcaseItem {
  id: string;
  kind: 'project' | 'program';
  to: string;
  badgeTop: string;
  title: LocalizedText;
  location: string;
  imageUrl: string;
  imageAlt: LocalizedText;
}

export function buildImpactShowcaseItems(
  projects: Project[],
  programs: Program[],
  limit = 6
): ImpactShowcaseItem[] {
  const verifiedProjects = projects
    .filter((proj) => proj.verified)
    .map<ImpactShowcaseItem>((proj) => ({
      id: proj.id,
      kind: 'project',
      to: `#proj-${proj.id}`,
      badgeTop: proj.year,
      title: proj.title,
      location: proj.location,
      imageUrl: proj.imageUrl,
      imageAlt: proj.imageCaption,
    }));

  const approvedPrograms = filterApprovedPublicPrograms(programs, 'all').map<ImpactShowcaseItem>(
    (prog, idx) => ({
      id: prog.id,
      kind: 'program',
      to: `/programs/${prog.slug}`,
      badgeTop: String(idx + 1).padStart(2, '0'),
      title: prog.title,
      location: prog.location,
      imageUrl: prog.imageUrl,
      imageAlt: prog.imageCaption,
    })
  );

  return [...verifiedProjects, ...approvedPrograms].slice(0, limit);
}

export function getLocalizedText(
  text: LocalizedText | undefined | null,
  language: Language
): string {
  if (!text) return '';
  const primary = text[language]?.trim();
  if (primary) return primary;
  return text.en?.trim() || text.rw?.trim() || '';
}

export function splitArticleBody(body: string): string[] {
  return body
    .replace(/\r\n?/g, '\n')
    .replace(/([.!?])(?=\p{Lu})/gu, '$1\n\n')
    .replace(/:(?=\p{Lu})/gu, ':\n\n')
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
}

export interface TranslationCompleteness {
  enComplete: boolean;
  rwComplete: boolean;
  percentComplete: number;
  missingFields: string[];
}

export function computeTranslationCompleteness(
  fields: Array<{ key: string; value: LocalizedText | undefined }>
): TranslationCompleteness {
  if (fields.length === 0) {
    return { enComplete: true, rwComplete: true, percentComplete: 100, missingFields: [] };
  }

  let enFilled = 0;
  let rwFilled = 0;
  const missingFields: string[] = [];

  for (const field of fields) {
    const enOk = Boolean(field.value?.en && field.value.en.trim().length > 0);
    const rwOk = Boolean(field.value?.rw && field.value.rw.trim().length > 0);
    if (enOk) enFilled += 1;
    else missingFields.push(`${field.key}.en`);

    if (rwOk) rwFilled += 1;
    else missingFields.push(`${field.key}.rw`);
  }

  const totalSlots = fields.length * 2;
  const filledSlots = enFilled + rwFilled;

  return {
    enComplete: enFilled === fields.length,
    rwComplete: rwFilled === fields.length,
    percentComplete: Math.round((filledSlots / totalSlots) * 100),
    missingFields,
  };
}

export function filterApprovedPublicPrograms(
  programs: Program[],
  category: ProgramCategory | 'all' = 'all'
): Program[] {
  return programs.filter((p) => {
    const isApproved =
      p.approvedByBoard &&
      (p.approvalStatus === 'approved_active' || p.approvalStatus === 'approved_upcoming');
    if (!isApproved) return false;
    if (category === 'all') return true;
    return p.category === category;
  });
}

export function filterOpportunities(
  opportunities: Opportunity[],
  options: {
    category?: OpportunityCategory | 'all';
    query?: string;
    language?: Language;
    includeClosed?: boolean;
    statusFilter?: 'all' | 'open' | 'closed';
  }
): Opportunity[] {
  const {
    category = 'all',
    query = '',
    language = 'en',
    includeClosed = false,
    statusFilter,
  } = options;
  const normalizedQuery = query.trim().toLowerCase();

  return opportunities.filter((opp) => {
    if (opp.status === 'draft') return false;
    if (statusFilter === 'open' && opp.status !== 'open') return false;
    if (statusFilter === 'closed' && opp.status !== 'closed') return false;
    if (!statusFilter && !includeClosed && opp.status === 'closed') return false;
    if (category !== 'all' && opp.category !== category) return false;

    if (!normalizedQuery) return true;
    const title = getLocalizedText(opp.title, language).toLowerCase();
    const summary = getLocalizedText(opp.summary, language).toLowerCase();
    const org = opp.organization.toLowerCase();
    const loc = opp.location.toLowerCase();
    return (
      title.includes(normalizedQuery) ||
      summary.includes(normalizedQuery) ||
      org.includes(normalizedQuery) ||
      loc.includes(normalizedQuery)
    );
  });
}

export function filterMediaAssets(
  media: MediaAsset[],
  category: MediaAsset['category'] | 'all' = 'all'
): MediaAsset[] {
  if (category === 'all') return media;
  return media.filter((asset) => asset.category === category);
}

export function filterNewsArticles(
  articles: NewsArticle[],
  options: {
    category?: NewsCategory | 'all';
    query?: string;
    language?: Language;
  }
): NewsArticle[] {
  const { category = 'all', query = '', language = 'en' } = options;
  const normalizedQuery = query.trim().toLowerCase();

  return articles
    .filter((article) => {
      if (article.status !== 'published') return false;
      if (category !== 'all' && article.category !== category) return false;
      if (!normalizedQuery) return true;
      const title = getLocalizedText(article.title, language).toLowerCase();
      const excerpt = getLocalizedText(article.excerpt, language).toLowerCase();
      return title.includes(normalizedQuery) || excerpt.includes(normalizedQuery);
    })
    .sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());
}

export const DEFAULT_MEMBER_VISIBILITY: MemberVisibility = {
  profilePublic: false,
  showEducation: false,
  showSkills: false,
  showAchievements: false,
  showProjects: false,
  showCertificates: false,
  showRecommendations: false,
};

export function sanitizePublicMemberProfile(member: MemberProfile) {
  if (member.status !== 'approved' || !member.visibility.profilePublic) {
    return null;
  }
  return {
    id: member.id,
    fullName: member.fullName,
    avatarUrl: member.avatarUrl || undefined,
    district: member.district,
    headline: member.headline,
    role: member.role,
    primaryPillar: member.primaryPillar,
    schoolUniversity: member.visibility.showEducation ? member.schoolUniversity : undefined,
    fieldOfStudy: member.visibility.showEducation ? member.fieldOfStudy : undefined,
    graduationYear: member.visibility.showEducation ? member.graduationYear : undefined,
    careerGoal: member.visibility.showProjects ? member.careerGoal : undefined,
    skills: member.visibility.showSkills ? member.skills : undefined,
    education: member.visibility.showEducation ? member.education : undefined,
    achievements: member.visibility.showAchievements ? member.achievements : undefined,
    projects: member.visibility.showProjects ? member.projects : undefined,
    certificates: member.visibility.showCertificates ? member.certificates : undefined,
    recommendations: member.visibility.showRecommendations ? member.recommendations : undefined,
  };
}

export function toSafeSlug(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}
