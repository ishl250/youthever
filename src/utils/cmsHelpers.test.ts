import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildImpactShowcaseItems,
  computeTranslationCompleteness,
  DEFAULT_MEMBER_VISIBILITY,
  filterApprovedPublicPrograms,
  filterMediaAssets,
  filterNewsArticles,
  filterOpportunities,
  getLocalizedText,
  sanitizePublicMemberProfile,
  splitArticleBody,
  toSafeSlug,
} from './cmsHelpers';
import { formatLocalizedDate } from './format';
import {
  getHeroKenBurnsTarget,
  getHeroLayerZIndex,
  getNextHeroIndex,
  getPrevHeroIndex,
} from './heroSlider';
import type {
  MediaAsset,
  MemberProfile,
  NewsArticle,
  Opportunity,
  Program,
  Project,
} from '../types/foundation';

test('computeTranslationCompleteness calculates bilingual completion accurately', () => {
  const full = computeTranslationCompleteness([
    { key: 'title', value: { en: 'Youth Summit', rw: 'Inama y’Urubyiruko' } },
    { key: 'summary', value: { en: 'Summary text', rw: 'Incamake' } },
  ]);
  assert.equal(full.enComplete, true);
  assert.equal(full.rwComplete, true);
  assert.equal(full.percentComplete, 100);
  assert.deepEqual(full.missingFields, []);

  const partial = computeTranslationCompleteness([
    { key: 'title', value: { en: 'Youth Summit', rw: '' } },
    { key: 'summary', value: { en: 'Summary text', rw: 'Incamake' } },
  ]);
  assert.equal(partial.enComplete, true);
  assert.equal(partial.rwComplete, false);
  assert.equal(partial.percentComplete, 75);
  assert.deepEqual(partial.missingFields, ['title.rw']);
});

test('filterApprovedPublicPrograms excludes unapproved and archived programs', () => {
  const programs: Program[] = [
    {
      id: 'p1',
      slug: 'leadership-cohort',
      pillarId: 'leadership',
      category: 'leadership-academy',
      title: { en: 'Leadership Academy', rw: 'Ishuri ry’Ubuyobozi' },
      summary: { en: 'Summary', rw: 'Incamake' },
      description: { en: 'Desc', rw: 'Ibisobanuro' },
      objectives: { en: ['Obj'], rw: ['Intego'] },
      eligibility: { en: 'Youth', rw: 'Urubyiruko' },
      schedule: { en: 'Weekly', rw: 'Buri cyumweru' },
      location: 'Inzozi Library, Nyakaliro',
      imageUrl: '/img.jpg',
      imageCaption: { en: 'Cap', rw: 'Cap' },
      approvalStatus: 'approved_active',
      approvedByBoard: true,
      registrationOpen: true,
      updatedAt: '2026-01-01',
    },
    {
      id: 'p2',
      slug: 'pending-program',
      pillarId: 'investment',
      category: 'financial-literacy',
      title: { en: 'Pending Program', rw: 'Gahunda Itegereje' },
      summary: { en: 'Summary', rw: 'Incamake' },
      description: { en: 'Desc', rw: 'Ibisobanuro' },
      objectives: { en: ['Obj'], rw: ['Intego'] },
      eligibility: { en: 'Youth', rw: 'Urubyiruko' },
      schedule: { en: 'Monthly', rw: 'Buri kwezi' },
      location: 'Nyakaliro',
      imageUrl: '/img.jpg',
      imageCaption: { en: 'Cap', rw: 'Cap' },
      approvalStatus: 'pending_approval',
      approvedByBoard: false,
      registrationOpen: false,
      updatedAt: '2026-01-01',
    },
  ];

  const publicList = filterApprovedPublicPrograms(programs, 'all');
  assert.equal(publicList.length, 1);
  assert.equal(publicList[0].id, 'p1');
});

test('buildImpactShowcaseItems combines verified projects and approved programs up to limit', () => {
  const projects: Project[] = [
    {
      id: 'proj-1',
      slug: 'hub',
      pillarId: 'youth-development',
      title: { en: 'Verified Project', rw: 'Umushinga Wemejwe' },
      summary: { en: 'S', rw: 'S' },
      outcomes: { en: 'O', rw: 'O' },
      location: 'Nyakaliro',
      year: '2026',
      status: 'completed',
      verified: true,
      imageUrl: '/p.jpg',
      imageCaption: { en: 'C', rw: 'C' },
    },
    {
      id: 'proj-unverified',
      slug: 'draft',
      pillarId: 'leadership',
      title: { en: 'Unverified', rw: 'Ntabwo Yemejwe' },
      summary: { en: 'S', rw: 'S' },
      outcomes: { en: 'O', rw: 'O' },
      location: 'Nyakaliro',
      year: '2026',
      status: 'planned',
      verified: false,
      imageUrl: '/p2.jpg',
      imageCaption: { en: 'C', rw: 'C' },
    },
  ];
  const programs: Program[] = [
    {
      id: 'prog-1',
      slug: 'academy',
      pillarId: 'leadership',
      category: 'leadership-academy',
      title: { en: 'Academy', rw: 'Ishuri' },
      summary: { en: 'S', rw: 'S' },
      description: { en: 'D', rw: 'D' },
      objectives: { en: ['A'], rw: ['A'] },
      eligibility: { en: 'Youth', rw: 'Urubyiruko' },
      schedule: { en: 'Weekly', rw: 'Buri cyumweru' },
      location: 'Inzozi Library',
      imageUrl: '/a.jpg',
      imageCaption: { en: 'C', rw: 'C' },
      approvalStatus: 'approved_active',
      approvedByBoard: true,
      registrationOpen: true,
      updatedAt: '2026-11-01',
    },
  ];

  const items = buildImpactShowcaseItems(projects, programs, 6);
  assert.equal(items.length, 2);
  assert.equal(items[0].kind, 'project');
  assert.equal(items[0].to, '#proj-proj-1');
  assert.equal(items[1].kind, 'program');
  assert.equal(items[1].to, '/programs/academy');
  assert.equal(items[1].badgeTop, '01');
});

test('filterOpportunities filters by category, statusFilter, and localized search query', () => {
  const opps: Opportunity[] = [
    {
      id: 'o1',
      slug: 'tech-fellowship',
      category: 'scholarship',
      title: { en: 'Digital Leadership Scholarship', rw: 'Buruse y’Ubuyobozi bw’Ikoranabuhanga' },
      organization: 'YETF Partners',
      location: 'Nyakaliro, Rwanda',
      deadline: '2026-12-31',
      summary: { en: 'Full support for digital skills', rw: 'Inkunga y’ubumenyi bw’ikoranabuhanga' },
      description: { en: 'Desc', rw: 'Ibisobanuro' },
      requirements: { en: ['Age 18-30'], rw: ['Imyaka 18-30'] },
      internalApply: true,
      status: 'open',
      createdAt: '2026-10-01',
    },
    {
      id: 'o2',
      slug: 'closed-role',
      category: 'internship',
      title: { en: 'Closed Internship', rw: 'Imenyerezamwuga Ryarangiye' },
      organization: 'Partner',
      location: 'Kigali',
      deadline: '2026-01-01',
      summary: { en: 'Closed', rw: 'Byarangiye' },
      description: { en: 'Closed', rw: 'Byarangiye' },
      requirements: { en: [], rw: [] },
      internalApply: true,
      status: 'closed',
      createdAt: '2026-01-01',
    },
  ];

  assert.equal(filterOpportunities(opps, { category: 'all', language: 'en' }).length, 1);
  assert.equal(filterOpportunities(opps, { statusFilter: 'all', language: 'en' }).length, 2);
  assert.equal(filterOpportunities(opps, { statusFilter: 'closed', language: 'en' }).length, 1);
  assert.equal(filterOpportunities(opps, { query: 'ikoranabuhanga', language: 'rw' }).length, 1);
  assert.equal(filterOpportunities(opps, { category: 'mentorship', language: 'en' }).length, 0);
});

test('filterMediaAssets filters gallery photos accurately by category', () => {
  const media: MediaAsset[] = [
    {
      id: 'm1',
      title: 'Library',
      url: '/1.jpg',
      altText: { en: 'A', rw: 'A' },
      caption: { en: 'C', rw: 'C' },
      category: 'library',
      isRepresentative: true,
      createdAt: '2026-11-01',
    },
    {
      id: 'm2',
      title: 'Leadership',
      url: '/2.jpg',
      altText: { en: 'A2', rw: 'A2' },
      caption: { en: 'C2', rw: 'C2' },
      category: 'leadership',
      isRepresentative: true,
      createdAt: '2026-11-01',
    },
  ];

  assert.equal(filterMediaAssets(media, 'all').length, 2);
  assert.equal(filterMediaAssets(media, 'leadership').length, 1);
  assert.equal(filterMediaAssets(media, 'technology').length, 0);
});

test('filterNewsArticles returns published articles sorted newest first', () => {
  const articles: NewsArticle[] = [
    {
      id: 'n1',
      slug: 'older',
      category: 'community',
      title: { en: 'Older', rw: 'Bya kera' },
      excerpt: { en: 'E1', rw: 'E1' },
      body: { en: 'B1', rw: 'B1' },
      author: 'YETF',
      publishedAt: '2026-01-10',
      featured: false,
      status: 'published',
      imageUrl: '/1.jpg',
      imageCaption: { en: 'C', rw: 'C' },
    },
    {
      id: 'n2',
      slug: 'newer',
      category: 'announcement',
      title: { en: 'Newer', rw: 'Bishya' },
      excerpt: { en: 'E2', rw: 'E2' },
      body: { en: 'B2', rw: 'B2' },
      author: 'YETF',
      publishedAt: '2026-10-15',
      featured: true,
      status: 'published',
      imageUrl: '/2.jpg',
      imageCaption: { en: 'C', rw: 'C' },
    },
    {
      id: 'n3',
      slug: 'draft',
      category: 'announcement',
      title: { en: 'Draft', rw: 'Inyandiko' },
      excerpt: { en: 'E3', rw: 'E3' },
      body: { en: 'B3', rw: 'B3' },
      author: 'YETF',
      publishedAt: '2026-11-01',
      featured: false,
      status: 'draft',
      imageUrl: '/3.jpg',
      imageCaption: { en: 'C', rw: 'C' },
    },
  ];

  const result = filterNewsArticles(articles, { language: 'en' });
  assert.equal(result.length, 2);
  assert.equal(result[0].id, 'n2');
});

test('sanitizePublicMemberProfile enforces private-by-default privacy controls', () => {
  const member: MemberProfile = {
    id: 'm1',
    fullName: 'Aline Mukamana',
    email: 'aline@example.rw',
    district: 'Rwamagana',
    phone: '+250780000000',
    headline: 'Community Youth Organizer',
    bio: 'Bio',
    role: 'member',
    status: 'approved',
    education: [{ id: 'e1', institution: 'UR', qualification: 'BSc', fieldOfStudy: 'CS', yearRange: '2022-2025' }],
    skills: ['Leadership', 'Python'],
    achievements: [],
    projects: [],
    certificates: [],
    recommendations: [],
    visibility: { ...DEFAULT_MEMBER_VISIBILITY },
    appliedOpportunityIds: [],
    documents: [],
    createdAt: '2026-01-01',
  };

  assert.equal(sanitizePublicMemberProfile(member), null);

  member.visibility.profilePublic = true;
  member.visibility.showSkills = true;
  const publicView = sanitizePublicMemberProfile(member);
  assert.ok(publicView);
  assert.deepEqual(publicView?.skills, ['Leadership', 'Python']);
  assert.equal(publicView?.education, undefined);
});

test('formatLocalizedDate and getLocalizedText work across en and rw', () => {
  assert.equal(formatLocalizedDate('2026-11-23', 'en'), 'November 23, 2026');
  assert.equal(formatLocalizedDate('2026-11-23', 'rw'), '23 Ugushyingo 2026');
  assert.equal(getLocalizedText({ en: 'Hello', rw: 'Muraho' }, 'rw'), 'Muraho');
  assert.equal(toSafeSlug('Leadership Academy 2026!'), 'leadership-academy-2026');
});

test('splitArticleBody restores readable paragraphs from concatenated CMS copy', () => {
  assert.deepEqual(
    splitArticleBody('Eleven youth met.Our group discussed village outreach:Each village will select an ambassador.'),
    [
      'Eleven youth met.',
      'Our group discussed village outreach:',
      'Each village will select an ambassador.',
    ]
  );
});

import {
  clampStep,
  CONTACT_STEP_FIELDS,
  getDefaultCategoryForTrack,
  getStepProgressPercent,
  MEMBER_REGISTER_STEP_FIELDS,
  MEMBERSHIP_STEP_FIELDS,
  paginateItems,
} from './formPagination';

test('heroSlider cycles across 4 slides cleanly and respects reduced motion', () => {
  assert.equal(getNextHeroIndex(0, 4), 1);
  assert.equal(getNextHeroIndex(3, 4), 0);
  assert.equal(getPrevHeroIndex(0, 4), 3);
  assert.equal(getPrevHeroIndex(2, 4), 1);

  assert.equal(getHeroLayerZIndex(2, 2, 1), 2);
  assert.equal(getHeroLayerZIndex(1, 2, 1), 1);
  assert.equal(getHeroLayerZIndex(0, 2, 1), 0);

  const activeMotion = getHeroKenBurnsTarget(1, true, true, false);
  assert.equal(activeMotion.opacity, 1);
  assert.equal(activeMotion.scale, 1);

  const outgoingBase = getHeroKenBurnsTarget(0, true, false, false);
  assert.equal(outgoingBase.opacity, 1);
  assert.equal(outgoingBase.scale, 1);

  const inactiveMotion = getHeroKenBurnsTarget(1, false, false, false);
  assert.equal(inactiveMotion.opacity, 0);
  assert.equal(inactiveMotion.scale, 1.065);

  const reduced = getHeroKenBurnsTarget(2, false, false, true);
  assert.equal(reduced.scale, 1);
  assert.equal(reduced.opacity, 0);
});

test('form pagination helpers clamp steps, compute percentages, and slice lists safely', () => {
  assert.equal(clampStep(-2, 4), 0);
  assert.equal(clampStep(1, 4), 1);
  assert.equal(clampStep(9, 4), 3);
  assert.equal(clampStep(2, 1), 0);

  assert.equal(getStepProgressPercent(0, 4), 25);
  assert.equal(getStepProgressPercent(1, 4), 50);
  assert.equal(getStepProgressPercent(3, 4), 100);
  assert.equal(getStepProgressPercent(0, 2), 50);

  const list = ['a', 'b', 'c', 'd', 'e', 'f', 'g'];
  const p1 = paginateItems(list, 1, 3);
  assert.deepEqual(p1.items, ['a', 'b', 'c']);
  assert.equal(p1.page, 1);
  assert.equal(p1.totalPages, 3);
  assert.equal(p1.hasPrev, false);
  assert.equal(p1.hasNext, true);
  assert.equal(p1.startIndex, 1);
  assert.equal(p1.endIndex, 3);

  const pOverflow = paginateItems(list, 99, 3);
  assert.deepEqual(pOverflow.items, ['g']);
  assert.equal(pOverflow.page, 3);
  assert.equal(pOverflow.startIndex, 7);
  assert.equal(pOverflow.endIndex, 7);

  const pEmpty = paginateItems([], 1, 5);
  assert.equal(pEmpty.totalItems, 0);
  assert.equal(pEmpty.totalPages, 1);
  assert.equal(pEmpty.startIndex, 0);
  assert.equal(pEmpty.endIndex, 0);
});

test('Concept Note step mappings and default member categories are consistent', () => {
  assert.equal(getDefaultCategoryForTrack('member'), 'active_member');
  assert.equal(getDefaultCategoryForTrack('mentor'), 'honorary_founder');
  assert.equal(getDefaultCategoryForTrack('partner'), 'partner_sponsor');
  assert.equal(getDefaultCategoryForTrack('volunteer'), 'active_member');

  assert.equal(MEMBERSHIP_STEP_FIELDS.length, 4);
  assert.equal(MEMBER_REGISTER_STEP_FIELDS.length, 2);
  assert.equal(CONTACT_STEP_FIELDS.length, 3);

  const flatMembership = MEMBERSHIP_STEP_FIELDS.flat();
  assert.equal(new Set(flatMembership).size, flatMembership.length);
  for (const requiredKey of [
    'fullName',
    'memberCategory',
    'schoolUniversity',
    'fieldOfStudy',
    'graduationYear',
    'skills',
    'achievementsSummary',
    'careerGoal',
    'primaryPillar',
    'supportNeeds',
    'consentAccepted',
  ]) {
    assert.ok(flatMembership.includes(requiredKey as (typeof flatMembership)[number]));
  }
});

test('sanitizePublicMemberProfile filters Concept Note Pillar 1 fields by opt-in visibility', () => {
  const member: MemberProfile = {
    id: 'm2',
    fullName: 'Eric Ndayishimiye',
    email: 'eric@example.rw',
    district: 'Rwamagana / Nyakaliro',
    phone: '+250780000001',
    headline: 'Final-Year Nursing Student',
    bio: 'Healthcare advocate',
    schoolUniversity: 'University of Rwanda',
    fieldOfStudy: 'Nursing',
    graduationYear: '2026',
    careerGoal: 'Community clinic health leadership',
    primaryPillar: 'youth-database',
    role: 'member',
    status: 'approved',
    education: [],
    skills: ['Patient Care'],
    achievements: [],
    projects: [],
    certificates: [],
    recommendations: [],
    visibility: { ...DEFAULT_MEMBER_VISIBILITY, profilePublic: true },
    appliedOpportunityIds: [],
    documents: [],
    createdAt: '2026-11-09',
  };

  const privateFieldsHidden = sanitizePublicMemberProfile(member);
  assert.ok(privateFieldsHidden);
  assert.equal(privateFieldsHidden?.schoolUniversity, undefined);
  assert.equal(privateFieldsHidden?.careerGoal, undefined);

  member.visibility.showEducation = true;
  member.visibility.showProjects = true;
  const optedIn = sanitizePublicMemberProfile(member);
  assert.equal(optedIn?.schoolUniversity, 'University of Rwanda');
  assert.equal(optedIn?.fieldOfStudy, 'Nursing');
  assert.equal(optedIn?.graduationYear, '2026');
  assert.equal(optedIn?.careerGoal, 'Community clinic health leadership');
});

