import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import express, { type Request, type Response, type NextFunction } from 'express';
import { createServer as createViteServer } from 'vite';
import { z } from 'zod';
import {
  hashPassword,
  signSessionToken,
  verifyConstantTime,
  verifyPassword,
  verifySessionToken,
  type SessionPayload,
} from './server/auth';
import { createInitialStore, type FoundationStore, type MemberAccountRecord } from './server/seedData';
import { DEFAULT_MEMBER_VISIBILITY, sanitizePublicMemberProfile, toSafeSlug } from './src/utils/cmsHelpers';

const PORT = Number(process.env.PORT || 3000);
const DATA_DIR = path.resolve(process.cwd(), 'data');
const STORE_PATH = path.join(DATA_DIR, 'foundation-store.json');

function loadStore(): FoundationStore {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (fs.existsSync(STORE_PATH)) {
      const raw = fs.readFileSync(STORE_PATH, 'utf8');
      return JSON.parse(raw) as FoundationStore;
    }
  } catch (err) {
    console.error('Failed to read store, initializing fresh store:', err);
  }
  const initial = createInitialStore();
  saveStore(initial);
  return initial;
}

function saveStore(store: FoundationStore): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(STORE_PATH, JSON.stringify(store, null, 2), 'utf8');
}

let store = loadStore();

function appendAuditLog(
  actor: string,
  actorRole: 'admin' | 'member' | 'system',
  action: string,
  targetType: string,
  targetId: string,
  summary: string
): void {
  store.auditLogs.unshift({
    id: `audit-${crypto.randomUUID().slice(0, 8)}`,
    actor,
    actorRole,
    action,
    targetType,
    targetId,
    summary,
    timestamp: new Date().toISOString(),
  });
  if (store.auditLogs.length > 200) {
    store.auditLogs = store.auditLogs.slice(0, 200);
  }
}

interface AuthedRequest extends Request {
  auth?: SessionPayload;
}

function extractBearer(req: Request): string | undefined {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return undefined;
  return header.slice('Bearer '.length).trim();
}

function requireAdmin(req: AuthedRequest, res: Response, next: NextFunction): void {
  const payload = verifySessionToken(extractBearer(req));
  if (!payload || (payload.role !== 'admin' && payload.role !== 'editor' && payload.role !== 'reviewer')) {
    res.status(401).json({ error: 'Administrator authentication required' });
    return;
  }
  req.auth = payload;
  next();
}

function requireMember(req: AuthedRequest, res: Response, next: NextFunction): void {
  const payload = verifySessionToken(extractBearer(req));
  if (!payload || payload.role !== 'member') {
    res.status(401).json({ error: 'Member authentication required' });
    return;
  }
  req.auth = payload;
  next();
}

function sanitizeMemberForSelf(member: MemberAccountRecord) {
  const { passwordHash: _ignored, ...rest } = member;
  return rest;
}

const localizedTextSchema = z.object({
  en: z.string(),
  rw: z.string(),
});

async function startServer(): Promise<void> {
  const app = express();
  app.set('trust proxy', true);
  app.use(express.json({ limit: '2mb' }));

  // SEO endpoints
  app.get('/robots.txt', (_req, res) => {
    const baseUrl = process.env.APP_URL || '';
    const lines = [
      'User-agent: *',
      'Allow: /',
      'Disallow: /admin/',
      'Disallow: /api/',
      baseUrl ? `Sitemap: ${baseUrl.replace(/\/$/, '')}/sitemap.xml` : '',
    ]
      .filter(Boolean)
      .join('\n');
    res.type('text/plain').send(lines);
  });

  app.get('/sitemap.xml', (req, res) => {
    const origin =
      process.env.APP_URL?.replace(/\/$/, '') || `${req.protocol}://${req.get('host') || 'localhost:3000'}`;
    const staticPaths = [
      '/',
      '/about',
      '/what-we-do',
      '/what-we-do/youth-database',
      '/what-we-do/youth-development',
      '/what-we-do/leadership',
      '/what-we-do/investment',
      '/what-we-do/achievements',
      '/programs',
      '/impact',
      '/gallery',
      '/opportunities',
      '/news',
      '/get-involved',
      '/contact',
      '/privacy-policy',
      '/terms-of-use',
      '/data-protection',
    ];
    const dynamicPaths = [
      ...store.programs
        .filter((p) => p.approvedByBoard && p.approvalStatus !== 'archived')
        .map((p) => `/programs/${p.slug}`),
      ...store.news.filter((n) => n.status === 'published').map((n) => `/news/${n.slug}`),
      ...store.opportunities.filter((o) => o.status !== 'draft').map((o) => `/opportunities/${o.slug}`),
    ];
    const urls = [...staticPaths, ...dynamicPaths]
      .map((p) => `<url><loc>${origin}${p}</loc></url>`)
      .join('');
    res.type('application/xml').send(
      `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`
    );
  });

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  // Public bootstrap endpoint
  app.get('/api/public/bootstrap', (_req, res) => {
    const approvedPrograms = store.programs.filter(
      (p) =>
        p.approvedByBoard &&
        (p.approvalStatus === 'approved_active' || p.approvalStatus === 'approved_upcoming')
    );
    const publishedNews = store.news.filter((n) => n.status === 'published');
    const publicOpportunities = store.opportunities.filter((o) => o.status !== 'draft');
    const verifiedProjects = store.projects.filter((p) => p.verified);
    const publishedPages = store.pages.filter((p) => p.status === 'published');
    const publicMembers = store.members
      .map(sanitizePublicMemberProfile)
      .filter((m): m is NonNullable<typeof m> => m !== null);

    res.json({
      pages: publishedPages,
      programs: approvedPrograms,
      projects: verifiedProjects,
      news: publishedNews,
      opportunities: publicOpportunities,
      partners: store.partners,
      media: store.media,
      settings: store.settings,
      publicMembers,
      stats: {
        approvedActiveProgramsCount: approvedPrograms.filter((p) => p.approvalStatus === 'approved_active').length,
        approvedUpcomingProgramsCount: approvedPrograms.filter((p) => p.approvalStatus === 'approved_upcoming').length,
        publishedNewsCount: publishedNews.length,
        openOpportunitiesCount: publicOpportunities.filter((o) => o.status === 'open').length,
        verifiedProjectsCount: verifiedProjects.length,
        verifiedPartnersCount: store.partners.filter((p) => p.verifiedStatus === 'verified').length,
      },
    });
  });

  // Public contact form
  const contactSchema = z.object({
    fullName: z.string().trim().min(2),
    email: z.string().trim().email(),
    phone: z.string().trim().optional(),
    organization: z.string().trim().optional(),
    inquiryType: z.enum(['general', 'partnership', 'mentorship', 'media', 'support']),
    subject: z.string().trim().min(4),
    message: z.string().trim().min(15),
  });

  app.post('/api/contact', (req, res) => {
    const parsed = contactSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid inquiry details', issues: parsed.error.issues });
      return;
    }
    const inquiry = {
      id: `inq-${crypto.randomUUID().slice(0, 8)}`,
      ...parsed.data,
      status: 'new' as const,
      createdAt: new Date().toISOString(),
    };
    store.inquiries.unshift(inquiry);
    appendAuditLog(
      parsed.data.email,
      'system',
      'INQUIRY_SUBMITTED',
      'inquiry',
      inquiry.id,
      `Contact inquiry (${parsed.data.inquiryType}) received from ${parsed.data.fullName}`
    );
    saveStore(store);
    res.status(201).json({ id: inquiry.id, status: inquiry.status });
  });

  // Public membership / involvement application aligned with Concept Note Pillar 1–5
  const pillarEnum = z.enum([
    'youth-database',
    'youth-development',
    'leadership',
    'investment',
    'achievements',
  ]);
  const memberCategoryEnum = z.enum([
    'active_member',
    'honorary_founder',
    'founding_member',
    'partner_sponsor',
  ]);
  const supportNeedEnum = z.enum([
    'employment',
    'internship',
    'capital_investors',
    'leadership_academy',
    'ip_legal_protection',
    'holistic_mentorship',
  ]);

  const applicationSchema = z.object({
    fullName: z.string().trim().min(2),
    email: z.string().trim().email(),
    phone: z.string().trim().min(8),
    district: z.string().trim().min(2),
    ageGroup: z.string().min(1),
    educationLevel: z.string().min(1),
    track: z.enum(['member', 'mentor', 'volunteer', 'partner']),
    memberCategory: memberCategoryEnum,
    schoolUniversity: z.string().trim().min(2),
    fieldOfStudy: z.string().trim().min(2),
    graduationYear: z.string().trim().regex(/^\d{4}$/),
    skills: z.string().trim().min(3),
    achievementsSummary: z.string().trim().min(5),
    careerGoal: z.string().trim().min(5),
    primaryPillar: pillarEnum,
    supportNeeds: z.array(supportNeedEnum).min(1),
    motivation: z.string().trim().min(20),
    intellectualPropertyNote: z.string().trim().optional(),
    consentAccepted: z.literal(true),
  });

  app.post('/api/membership/apply', (req, res) => {
    const parsed = applicationSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid application details', issues: parsed.error.issues });
      return;
    }
    const application = {
      id: `app-${crypto.randomUUID().slice(0, 8)}`,
      ...parsed.data,
      status: 'pending' as const,
      submittedAt: new Date().toISOString(),
    };
    store.applications.unshift(application);
    appendAuditLog(
      parsed.data.email,
      'system',
      'MEMBERSHIP_APPLIED',
      'application',
      application.id,
      `New ${parsed.data.memberCategory} (${parsed.data.track}) application from ${parsed.data.fullName}`
    );
    saveStore(store);
    res.status(201).json({ id: application.id, status: application.status });
  });

  // Member Portal Auth & Profile Routes
  const memberRegisterSchema = z.object({
    fullName: z.string().trim().min(2),
    email: z.string().trim().email(),
    password: z.string().min(8),
    phone: z.string().trim().min(8),
    district: z.string().trim().min(2),
    schoolUniversity: z.string().trim().min(2),
    fieldOfStudy: z.string().trim().min(2),
    graduationYear: z.string().trim().regex(/^\d{4}$/),
    careerGoal: z.string().trim().min(5),
    headline: z.string().trim().min(4),
    consentAccepted: z.literal(true),
  });

  app.post('/api/member/register', (req, res) => {
    const parsed = memberRegisterSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid registration details', issues: parsed.error.issues });
      return;
    }
    const emailLower = parsed.data.email.toLowerCase();
    if (store.members.some((m) => m.email.toLowerCase() === emailLower)) {
      res.status(409).json({ error: 'An account with this email already exists' });
      return;
    }
    const newMember: MemberAccountRecord = {
      id: `mem-${crypto.randomUUID().slice(0, 8)}`,
      fullName: parsed.data.fullName,
      email: emailLower,
      district: parsed.data.district,
      phone: parsed.data.phone,
      headline: parsed.data.headline,
      bio: '',
      schoolUniversity: parsed.data.schoolUniversity,
      fieldOfStudy: parsed.data.fieldOfStudy,
      graduationYear: parsed.data.graduationYear,
      careerGoal: parsed.data.careerGoal,
      achievementsSummary: '',
      primaryPillar: 'youth-database',
      memberCategory: 'active_member',
      intellectualPropertyNote: '',
      role: 'member',
      status: 'pending',
      education: [
        {
          id: `edu-${crypto.randomUUID().slice(0, 6)}`,
          institution: parsed.data.schoolUniversity,
          qualification: 'Academic / Training Cohort',
          fieldOfStudy: parsed.data.fieldOfStudy,
          yearRange: parsed.data.graduationYear,
        },
      ],
      skills: [],
      achievements: [],
      projects: [],
      certificates: [],
      recommendations: [],
      visibility: { ...DEFAULT_MEMBER_VISIBILITY },
      appliedOpportunityIds: [],
      passwordHash: hashPassword(parsed.data.password),
      createdAt: new Date().toISOString(),
    };
    store.members.unshift(newMember);
    appendAuditLog(
      newMember.email,
      'member',
      'MEMBER_REGISTERED',
      'member',
      newMember.id,
      `Member account created in Youth Database with private-by-default profile`
    );
    saveStore(store);

    const token = signSessionToken({
      sub: newMember.id,
      email: newMember.email,
      name: newMember.fullName,
      role: 'member',
    });
    res.status(201).json({ token, member: sanitizeMemberForSelf(newMember) });
  });

  app.post('/api/member/login', (req, res) => {
    const parsed = z
      .object({ email: z.string().trim().email(), password: z.string().min(1) })
      .safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Valid email and password are required' });
      return;
    }
    const member = store.members.find((m) => m.email.toLowerCase() === parsed.data.email.toLowerCase());
    if (!member || !verifyPassword(parsed.data.password, member.passwordHash)) {
      res.status(401).json({ error: 'Invalid member email or password' });
      return;
    }
    const token = signSessionToken({
      sub: member.id,
      email: member.email,
      name: member.fullName,
      role: 'member',
    });
    res.json({ token, member: sanitizeMemberForSelf(member) });
  });

  app.get('/api/member/me', requireMember, (req: AuthedRequest, res) => {
    const member = store.members.find((m) => m.id === req.auth?.sub);
    if (!member) {
      res.status(404).json({ error: 'Member profile not found' });
      return;
    }
    res.json({ member: sanitizeMemberForSelf(member) });
  });

  const memberUpdateSchema = z.object({
    fullName: z.string().trim().min(2).optional(),
    district: z.string().trim().min(2).optional(),
    phone: z.string().trim().min(8).optional(),
    headline: z.string().trim().min(2).optional(),
    bio: z.string().max(1200).optional(),
    schoolUniversity: z.string().trim().min(2).optional(),
    fieldOfStudy: z.string().trim().min(2).optional(),
    graduationYear: z.string().trim().max(12).optional(),
    careerGoal: z.string().trim().max(500).optional(),
    achievementsSummary: z.string().trim().max(1000).optional(),
    primaryPillar: pillarEnum.optional(),
    memberCategory: memberCategoryEnum.optional(),
    intellectualPropertyNote: z.string().trim().max(1000).optional(),
    skills: z.array(z.string().trim().min(1)).optional(),
    education: z
      .array(
        z.object({
          id: z.string(),
          institution: z.string().trim().min(2),
          qualification: z.string().trim().min(2),
          fieldOfStudy: z.string().trim().min(2),
          yearRange: z.string().trim().min(2),
        })
      )
      .optional(),
    projects: z
      .array(
        z.object({
          id: z.string(),
          title: z.string().trim().min(2),
          role: z.string().trim().min(2),
          summary: z.string().trim().min(4),
          year: z.string().trim().min(2),
        })
      )
      .optional(),
    certificates: z
      .array(
        z.object({
          id: z.string(),
          name: z.string().trim().min(2),
          organization: z.string().trim().min(2),
          issuedAt: z.string().trim().min(2),
        })
      )
      .optional(),
    achievements: z
      .array(
        z.object({
          id: z.string(),
          title: z.string().trim().min(2),
          issuer: z.string().trim().min(2),
          year: z.string().trim().min(2),
          verified: z.boolean(),
        })
      )
      .optional(),
    visibility: z
      .object({
        profilePublic: z.boolean(),
        showEducation: z.boolean(),
        showSkills: z.boolean(),
        showAchievements: z.boolean(),
        showProjects: z.boolean(),
        showCertificates: z.boolean(),
        showRecommendations: z.boolean(),
      })
      .optional(),
  });

  app.patch('/api/member/profile', requireMember, (req: AuthedRequest, res) => {
    const member = store.members.find((m) => m.id === req.auth?.sub);
    if (!member) {
      res.status(404).json({ error: 'Member profile not found' });
      return;
    }
    const parsed = memberUpdateSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid profile update', issues: parsed.error.issues });
      return;
    }

    const { achievements, ...rest } = parsed.data;
    Object.assign(member, rest);
    if (achievements) {
      // Members cannot self-verify achievements; preserve existing verification status
      const existingMap = new Map(member.achievements.map((a) => [a.id, a.verified]));
      member.achievements = achievements.map((a) => ({
        ...a,
        verified: existingMap.get(a.id) ?? false,
      }));
    }
    appendAuditLog(
      member.email,
      'member',
      'MEMBER_PROFILE_UPDATED',
      'member',
      member.id,
      `Member updated profile and privacy settings`
    );
    saveStore(store);
    res.json({ member: sanitizeMemberForSelf(member) });
  });

  app.post('/api/member/opportunities/:id/apply', requireMember, (req: AuthedRequest, res) => {
    const member = store.members.find((m) => m.id === req.auth?.sub);
    if (!member) {
      res.status(404).json({ error: 'Member not found' });
      return;
    }
    const opp = store.opportunities.find((o) => o.id === req.params.id && o.status === 'open');
    if (!opp) {
      res.status(404).json({ error: 'Open opportunity not found' });
      return;
    }
    if (!member.appliedOpportunityIds.includes(opp.id)) {
      member.appliedOpportunityIds.push(opp.id);
      appendAuditLog(
        member.email,
        'member',
        'OPPORTUNITY_APPLIED',
        'opportunity',
        opp.id,
        `Member applied to opportunity: ${opp.title.en}`
      );
      saveStore(store);
    }
    res.json({ member: sanitizeMemberForSelf(member) });
  });

  // Admin Auth Status, First-Run Claim & Sign-In
  app.get('/api/auth/status', (req, res) => {
    const envPasscode = process.env.ADMIN_PASSCODE?.trim();
    const adminConfigured = Boolean(envPasscode) || store.admins.length > 0;
    const session = verifySessionToken(extractBearer(req));
    const isAdminSession = Boolean(
      session && (session.role === 'admin' || session.role === 'editor' || session.role === 'reviewer')
    );

    res.json({
      adminConfigured,
      hasEnvPasscode: Boolean(envPasscode),
      authenticated: isAdminSession,
      user: isAdminSession ? session : null,
    });
  });

  app.post('/api/auth/bootstrap-admin', (req, res) => {
    const envPasscode = process.env.ADMIN_PASSCODE?.trim();
    if (envPasscode || store.admins.length > 0) {
      res.status(409).json({ error: 'Administrator credentials are already configured' });
      return;
    }
    const parsed = z
      .object({
        name: z.string().trim().min(2),
        email: z.string().trim().email(),
        password: z.string().min(8),
      })
      .safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Valid name, email, and password (8+ chars) required' });
      return;
    }

    const admin = {
      id: `adm-${crypto.randomUUID().slice(0, 8)}`,
      name: parsed.data.name,
      email: parsed.data.email.toLowerCase(),
      role: 'admin' as const,
      passwordHash: hashPassword(parsed.data.password),
      createdAt: new Date().toISOString(),
    };
    store.admins.push(admin);
    appendAuditLog(
      admin.email,
      'admin',
      'ADMIN_CLAIMED',
      'admin',
      admin.id,
      `Primary institutional administrator account claimed`
    );
    saveStore(store);

    const token = signSessionToken({
      sub: admin.id,
      email: admin.email,
      name: admin.name,
      role: 'admin',
    });
    res.status(201).json({
      token,
      user: { sub: admin.id, email: admin.email, name: admin.name, role: 'admin' },
    });
  });

  app.post('/api/auth/login', (req, res) => {
    const parsed = z
      .object({
        email: z.string().trim().email().optional(),
        password: z.string().min(1),
      })
      .safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Credentials are required' });
      return;
    }

    const envPasscode = process.env.ADMIN_PASSCODE?.trim();
    if (envPasscode) {
      if (!verifyConstantTime(parsed.data.password, envPasscode)) {
        res.status(401).json({ error: 'Invalid administrator credentials' });
        return;
      }
      const email = parsed.data.email?.toLowerCase() || 'admin@youthevertaskforce.org';
      const token = signSessionToken({
        sub: 'env-admin',
        email,
        name: 'Foundation Administrator',
        role: 'admin',
      });
      res.json({
        token,
        user: { sub: 'env-admin', email, name: 'Foundation Administrator', role: 'admin' },
      });
      return;
    }

    if (!parsed.data.email) {
      res.status(400).json({ error: 'Administrator email is required' });
      return;
    }
    const admin = store.admins.find((a) => a.email.toLowerCase() === parsed.data.email?.toLowerCase());
    if (!admin || !verifyPassword(parsed.data.password, admin.passwordHash)) {
      res.status(401).json({ error: 'Invalid administrator email or password' });
      return;
    }

    const token = signSessionToken({
      sub: admin.id,
      email: admin.email,
      name: admin.name,
      role: admin.role,
    });
    res.json({
      token,
      user: { sub: admin.id, email: admin.email, name: admin.name, role: admin.role },
    });
  });

  // Protected Admin Overview & CMS Endpoints
  app.get('/api/admin/overview', requireAdmin, (_req: AuthedRequest, res) => {
    res.json({
      pages: store.pages,
      programs: store.programs,
      projects: store.projects,
      news: store.news,
      opportunities: store.opportunities,
      partners: store.partners,
      media: store.media,
      members: store.members.map(sanitizeMemberForSelf),
      applications: store.applications,
      inquiries: store.inquiries,
      auditLogs: store.auditLogs.slice(0, 50),
      settings: store.settings,
      admins: store.admins.map(({ passwordHash: _p, ...rest }) => rest),
    });
  });

  // Admin: Pages CRUD
  app.post('/api/admin/pages', requireAdmin, (req: AuthedRequest, res) => {
    const parsed = z
      .object({
        title: localizedTextSchema,
        subtitle: localizedTextSchema,
        body: localizedTextSchema,
        seoDescription: localizedTextSchema,
        status: z.enum(['published', 'draft', 'archived']),
        slug: z.string().optional(),
      })
      .safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid page payload' });
      return;
    }
    const page = {
      id: `page-${crypto.randomUUID().slice(0, 8)}`,
      slug: toSafeSlug(parsed.data.slug || parsed.data.title.en || 'page'),
      title: parsed.data.title,
      subtitle: parsed.data.subtitle,
      body: parsed.data.body,
      seoDescription: parsed.data.seoDescription,
      status: parsed.data.status,
      updatedAt: new Date().toISOString().slice(0, 10),
    };
    store.pages.unshift(page);
    appendAuditLog(req.auth!.email, 'admin', 'PAGE_CREATED', 'page', page.id, `Created page: ${page.title.en}`);
    saveStore(store);
    res.status(201).json(page);
  });

  app.put('/api/admin/pages/:id', requireAdmin, (req: AuthedRequest, res) => {
    const idx = store.pages.findIndex((p) => p.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Page not found' });
      return;
    }
    const existing = store.pages[idx];
    store.pages[idx] = {
      ...existing,
      ...req.body,
      id: existing.id,
      updatedAt: new Date().toISOString().slice(0, 10),
    };
    appendAuditLog(req.auth!.email, 'admin', 'PAGE_UPDATED', 'page', existing.id, `Updated page: ${store.pages[idx].title.en}`);
    saveStore(store);
    res.json(store.pages[idx]);
  });

  app.delete('/api/admin/pages/:id', requireAdmin, (req: AuthedRequest, res) => {
    const idx = store.pages.findIndex((p) => p.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Page not found' });
      return;
    }
    const removed = store.pages.splice(idx, 1)[0];
    appendAuditLog(req.auth!.email, 'admin', 'PAGE_DELETED', 'page', removed.id, `Deleted page: ${removed.title.en}`);
    saveStore(store);
    res.json({ deleted: true });
  });

  // Admin: Programs CRUD
  app.post('/api/admin/programs', requireAdmin, (req: AuthedRequest, res) => {
    const body = req.body;
    if (!body?.title?.en) {
      res.status(400).json({ error: 'Program English title required' });
      return;
    }
    const program = {
      id: `prog-${crypto.randomUUID().slice(0, 8)}`,
      slug: toSafeSlug(body.slug || body.title.en),
      pillarId: body.pillarId || 'leadership',
      category: body.category || 'leadership-academy',
      title: body.title,
      summary: body.summary || { en: '', rw: '' },
      description: body.description || { en: '', rw: '' },
      objectives: body.objectives || { en: [], rw: [] },
      eligibility: body.eligibility || { en: '', rw: '' },
      schedule: body.schedule || { en: '', rw: '' },
      location: body.location || 'Inzozi Library, Nyakaliro, Rwanda',
      imageUrl: body.imageUrl || LEADERSHIP_WORKSHOP_IMG_FALLBACK,
      imageCaption: body.imageCaption || { en: 'Representative documentary scene', rw: 'Ifoto igaragaza ibikorwa' },
      approvalStatus: body.approvalStatus || 'pending_approval',
      approvedByBoard: Boolean(body.approvedByBoard),
      registrationOpen: Boolean(body.registrationOpen),
      updatedAt: new Date().toISOString().slice(0, 10),
    };
    store.programs.unshift(program);
    appendAuditLog(req.auth!.email, 'admin', 'PROGRAM_CREATED', 'program', program.id, `Created program: ${program.title.en}`);
    saveStore(store);
    res.status(201).json(program);
  });

  app.put('/api/admin/programs/:id', requireAdmin, (req: AuthedRequest, res) => {
    const idx = store.programs.findIndex((p) => p.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Program not found' });
      return;
    }
    const existing = store.programs[idx];
    store.programs[idx] = {
      ...existing,
      ...req.body,
      id: existing.id,
      updatedAt: new Date().toISOString().slice(0, 10),
    };
    appendAuditLog(req.auth!.email, 'admin', 'PROGRAM_UPDATED', 'program', existing.id, `Updated program: ${store.programs[idx].title.en}`);
    saveStore(store);
    res.json(store.programs[idx]);
  });

  app.delete('/api/admin/programs/:id', requireAdmin, (req: AuthedRequest, res) => {
    const idx = store.programs.findIndex((p) => p.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Program not found' });
      return;
    }
    const removed = store.programs.splice(idx, 1)[0];
    appendAuditLog(req.auth!.email, 'admin', 'PROGRAM_DELETED', 'program', removed.id, `Deleted program: ${removed.title.en}`);
    saveStore(store);
    res.json({ deleted: true });
  });

  // Admin: Projects CRUD
  app.post('/api/admin/projects', requireAdmin, (req: AuthedRequest, res) => {
    const body = req.body;
    if (!body?.title?.en) {
      res.status(400).json({ error: 'Project title required' });
      return;
    }
    const project = {
      id: `proj-${crypto.randomUUID().slice(0, 8)}`,
      slug: toSafeSlug(body.slug || body.title.en),
      pillarId: body.pillarId || 'community-engagement',
      title: body.title,
      summary: body.summary || { en: '', rw: '' },
      outcomes: body.outcomes || { en: '', rw: '' },
      location: body.location || 'Nyakaliro, Rwanda',
      year: body.year || '2026',
      status: body.status || 'in_progress',
      verified: Boolean(body.verified),
      imageUrl: body.imageUrl || '/src/assets/images/community_impact_rwanda_1795455207207.jpg',
      imageCaption: body.imageCaption || { en: 'Representative documentary scene', rw: 'Ifoto igaragaza ibikorwa' },
    };
    store.projects.unshift(project);
    appendAuditLog(req.auth!.email, 'admin', 'PROJECT_CREATED', 'project', project.id, `Created project: ${project.title.en}`);
    saveStore(store);
    res.status(201).json(project);
  });

  app.put('/api/admin/projects/:id', requireAdmin, (req: AuthedRequest, res) => {
    const idx = store.projects.findIndex((p) => p.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Project not found' });
      return;
    }
    const existing = store.projects[idx];
    store.projects[idx] = { ...existing, ...req.body, id: existing.id };
    appendAuditLog(req.auth!.email, 'admin', 'PROJECT_UPDATED', 'project', existing.id, `Updated project: ${store.projects[idx].title.en}`);
    saveStore(store);
    res.json(store.projects[idx]);
  });

  // Admin: News CRUD
  app.post('/api/admin/news', requireAdmin, (req: AuthedRequest, res) => {
    const body = req.body;
    if (!body?.title?.en) {
      res.status(400).json({ error: 'Article English title required' });
      return;
    }
    const article = {
      id: `news-${crypto.randomUUID().slice(0, 8)}`,
      slug: toSafeSlug(body.slug || body.title.en),
      category: body.category || 'announcement',
      title: body.title,
      excerpt: body.excerpt || { en: '', rw: '' },
      body: body.body || { en: '', rw: '' },
      author: body.author || req.auth!.name,
      publishedAt: body.publishedAt || new Date().toISOString().slice(0, 10),
      featured: Boolean(body.featured),
      status: body.status || 'draft',
      imageUrl: body.imageUrl || '/src/assets/images/hero_rwandan_youth_library_1795455207752.jpg',
      imageCaption: body.imageCaption || { en: 'Representative documentary scene', rw: 'Ifoto igaragaza ibikorwa' },
    };
    store.news.unshift(article);
    appendAuditLog(req.auth!.email, 'admin', 'NEWS_CREATED', 'news', article.id, `Created article: ${article.title.en}`);
    saveStore(store);
    res.status(201).json(article);
  });

  app.put('/api/admin/news/:id', requireAdmin, (req: AuthedRequest, res) => {
    const idx = store.news.findIndex((n) => n.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Article not found' });
      return;
    }
    const existing = store.news[idx];
    store.news[idx] = { ...existing, ...req.body, id: existing.id };
    appendAuditLog(req.auth!.email, 'admin', 'NEWS_UPDATED', 'news', existing.id, `Updated article: ${store.news[idx].title.en}`);
    saveStore(store);
    res.json(store.news[idx]);
  });

  app.delete('/api/admin/news/:id', requireAdmin, (req: AuthedRequest, res) => {
    const idx = store.news.findIndex((n) => n.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Article not found' });
      return;
    }
    const removed = store.news.splice(idx, 1)[0];
    appendAuditLog(req.auth!.email, 'admin', 'NEWS_DELETED', 'news', removed.id, `Deleted article: ${removed.title.en}`);
    saveStore(store);
    res.json({ deleted: true });
  });

  // Admin: Opportunities CRUD
  app.post('/api/admin/opportunities', requireAdmin, (req: AuthedRequest, res) => {
    const body = req.body;
    if (!body?.title?.en) {
      res.status(400).json({ error: 'Opportunity title required' });
      return;
    }
    const opp = {
      id: `opp-${crypto.randomUUID().slice(0, 8)}`,
      slug: toSafeSlug(body.slug || body.title.en),
      category: body.category || 'training',
      title: body.title,
      organization: body.organization || 'Youth Ever Taskforce Foundation',
      location: body.location || 'Nyakaliro, Rwanda',
      deadline: body.deadline || '2027-01-31',
      summary: body.summary || { en: '', rw: '' },
      description: body.description || { en: '', rw: '' },
      requirements: body.requirements || { en: [], rw: [] },
      applicationUrl: body.applicationUrl || undefined,
      internalApply: body.internalApply !== false,
      status: body.status || 'open',
      createdAt: new Date().toISOString().slice(0, 10),
    };
    store.opportunities.unshift(opp);
    appendAuditLog(req.auth!.email, 'admin', 'OPPORTUNITY_CREATED', 'opportunity', opp.id, `Created opportunity: ${opp.title.en}`);
    saveStore(store);
    res.status(201).json(opp);
  });

  app.put('/api/admin/opportunities/:id', requireAdmin, (req: AuthedRequest, res) => {
    const idx = store.opportunities.findIndex((o) => o.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Opportunity not found' });
      return;
    }
    const existing = store.opportunities[idx];
    store.opportunities[idx] = { ...existing, ...req.body, id: existing.id };
    appendAuditLog(req.auth!.email, 'admin', 'OPPORTUNITY_UPDATED', 'opportunity', existing.id, `Updated opportunity: ${store.opportunities[idx].title.en}`);
    saveStore(store);
    res.json(store.opportunities[idx]);
  });

  // Admin: Membership Application Review & Member Approval
  app.patch('/api/admin/applications/:id', requireAdmin, (req: AuthedRequest, res) => {
    const parsed = z
      .object({
        status: z.enum(['pending', 'approved', 'needs_info', 'declined']),
        reviewNotes: z.string().optional(),
      })
      .safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid status update' });
      return;
    }
    const appItem = store.applications.find((a) => a.id === req.params.id);
    if (!appItem) {
      res.status(404).json({ error: 'Application not found' });
      return;
    }
    appItem.status = parsed.data.status;
    appItem.reviewNotes = parsed.data.reviewNotes;
    appItem.reviewedAt = new Date().toISOString();

    if (parsed.data.status === 'approved') {
      const existingMember = store.members.find((m) => m.email.toLowerCase() === appItem.email.toLowerCase());
      if (existingMember) {
        existingMember.status = 'approved';
        if (appItem.track === 'mentor') existingMember.role = 'mentor';
        existingMember.schoolUniversity = existingMember.schoolUniversity || appItem.schoolUniversity;
        existingMember.fieldOfStudy = existingMember.fieldOfStudy || appItem.fieldOfStudy;
        existingMember.graduationYear = existingMember.graduationYear || appItem.graduationYear;
        existingMember.careerGoal = existingMember.careerGoal || appItem.careerGoal;
        existingMember.achievementsSummary =
          existingMember.achievementsSummary || appItem.achievementsSummary;
        existingMember.primaryPillar = existingMember.primaryPillar || appItem.primaryPillar;
        existingMember.memberCategory = existingMember.memberCategory || appItem.memberCategory;
        existingMember.intellectualPropertyNote =
          existingMember.intellectualPropertyNote || appItem.intellectualPropertyNote;
      }
    }

    appendAuditLog(
      req.auth!.email,
      'admin',
      `APPLICATION_${parsed.data.status.toUpperCase()}`,
      'application',
      appItem.id,
      `Application for ${appItem.fullName} marked ${parsed.data.status}`
    );
    saveStore(store);
    res.json(appItem);
  });

  app.patch('/api/admin/members/:id', requireAdmin, (req: AuthedRequest, res) => {
    const member = store.members.find((m) => m.id === req.params.id);
    if (!member) {
      res.status(404).json({ error: 'Member not found' });
      return;
    }
    const parsed = z
      .object({
        status: z.enum(['pending', 'approved', 'suspended']).optional(),
        role: z.enum(['member', 'mentor']).optional(),
        verifyAchievementId: z.string().optional(),
      })
      .safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid member update' });
      return;
    }
    if (parsed.data.status) member.status = parsed.data.status;
    if (parsed.data.role) member.role = parsed.data.role;
    if (parsed.data.verifyAchievementId) {
      const ach = member.achievements.find((a) => a.id === parsed.data.verifyAchievementId);
      if (ach) ach.verified = true;
    }
    appendAuditLog(
      req.auth!.email,
      'admin',
      'MEMBER_REVIEWED',
      'member',
      member.id,
      `Updated member ${member.fullName} (${member.status})`
    );
    saveStore(store);
    res.json(sanitizeMemberForSelf(member));
  });

  // Admin: Partners, Media, Inquiries, Settings & Admin Permissions
  app.post('/api/admin/partners', requireAdmin, (req: AuthedRequest, res) => {
    const body = req.body;
    if (!body?.name) {
      res.status(400).json({ error: 'Partner name required' });
      return;
    }
    const partner = {
      id: `part-${crypto.randomUUID().slice(0, 8)}`,
      name: body.name,
      sector: body.sector || { en: 'Institutional Partner', rw: 'Umufatanyabikorwa' },
      description: body.description || { en: '', rw: '' },
      verifiedStatus: body.verifiedStatus === 'verified' ? ('verified' as const) : ('collaboration_open' as const),
      websiteUrl: body.websiteUrl || undefined,
    };
    store.partners.unshift(partner);
    appendAuditLog(req.auth!.email, 'admin', 'PARTNER_ADDED', 'partner', partner.id, `Added partner: ${partner.name}`);
    saveStore(store);
    res.status(201).json(partner);
  });

  app.post('/api/admin/media', requireAdmin, (req: AuthedRequest, res) => {
    const body = req.body;
    if (!body?.title || !body?.url) {
      res.status(400).json({ error: 'Media title and image URL/data required' });
      return;
    }
    // Validate URL scheme: allow relative /, https:, http:, or safe image data URLs (png/jpeg/webp only, never svg)
    const urlStr = String(body.url).trim();
    const isSafeRelative = urlStr.startsWith('/');
    const isSafeHttp = urlStr.startsWith('https://') || urlStr.startsWith('http://');
    const isSafeRasterDataUrl = /^data:image\/(png|jpeg|jpg|webp);base64,/i.test(urlStr);
    if (!isSafeRelative && !isSafeHttp && !isSafeRasterDataUrl) {
      res.status(400).json({ error: 'Unsupported media URL or image format' });
      return;
    }
    const asset = {
      id: `media-${crypto.randomUUID().slice(0, 8)}`,
      title: String(body.title).trim(),
      url: urlStr,
      altText: body.altText || { en: body.title, rw: body.title },
      caption: body.caption || { en: '', rw: '' },
      category: body.category || 'community',
      isRepresentative: Boolean(body.isRepresentative),
      createdAt: new Date().toISOString().slice(0, 10),
    };
    store.media.unshift(asset);
    appendAuditLog(req.auth!.email, 'admin', 'MEDIA_ADDED', 'media', asset.id, `Added media asset: ${asset.title}`);
    saveStore(store);
    res.status(201).json(asset);
  });

  app.patch('/api/admin/inquiries/:id', requireAdmin, (req: AuthedRequest, res) => {
    const inquiry = store.inquiries.find((i) => i.id === req.params.id);
    if (!inquiry) {
      res.status(404).json({ error: 'Inquiry not found' });
      return;
    }
    const status = req.body?.status;
    if (status === 'new' || status === 'reviewed' || status === 'responded') {
      inquiry.status = status;
      saveStore(store);
    }
    res.json(inquiry);
  });

  app.put('/api/admin/settings', requireAdmin, (req: AuthedRequest, res) => {
    store.settings = {
      ...store.settings,
      ...req.body,
      updatedAt: new Date().toISOString().slice(0, 10),
    };
    appendAuditLog(req.auth!.email, 'admin', 'SETTINGS_UPDATED', 'settings', 'global', `Updated site settings`);
    saveStore(store);
    res.json(store.settings);
  });

  app.post('/api/admin/users', requireAdmin, (req: AuthedRequest, res) => {
    if (req.auth!.role !== 'admin') {
      res.status(403).json({ error: 'Only primary administrators can manage admin roles' });
      return;
    }
    const parsed = z
      .object({
        name: z.string().trim().min(2),
        email: z.string().trim().email(),
        role: z.enum(['admin', 'editor', 'reviewer']),
        password: z.string().min(8),
      })
      .safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid admin user details' });
      return;
    }
    if (store.admins.some((a) => a.email.toLowerCase() === parsed.data.email.toLowerCase())) {
      res.status(409).json({ error: 'Administrator email already exists' });
      return;
    }
    const admin = {
      id: `adm-${crypto.randomUUID().slice(0, 8)}`,
      name: parsed.data.name,
      email: parsed.data.email.toLowerCase(),
      role: parsed.data.role,
      passwordHash: hashPassword(parsed.data.password),
      createdAt: new Date().toISOString(),
    };
    store.admins.push(admin);
    appendAuditLog(
      req.auth!.email,
      'admin',
      'ADMIN_USER_CREATED',
      'admin',
      admin.id,
      `Added ${admin.role} account for ${admin.email}`
    );
    saveStore(store);
    const { passwordHash: _p, ...safeAdmin } = admin;
    res.status(201).json(safeAdmin);
  });

  // Vite middleware in dev, static serving in production
  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true, allowedHosts: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Youth Ever Taskforce Foundation server running on http://0.0.0.0:${PORT}`);
  });
}

const LEADERSHIP_WORKSHOP_IMG_FALLBACK = '/src/assets/images/leadership_workshop_rwanda_1795455207600.jpg';

startServer().catch((err) => {
  console.error('Server failed to start:', err);
  process.exit(1);
});
