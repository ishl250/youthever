import { Router } from 'express';
import mongoose from 'mongoose';
import {
  AdminModel,
  ApplicationMessageModel,
  ApplicationModel,
  InquiryModel,
  MediaModel,
  MemberModel,
  MeetingModel,
  AttendanceModel,
  NewsModel,
  OpportunityModel,
  PageModel,
  PartnerModel,
  ProgramModel,
  ProjectModel,
  SettingModel,
  TeamUnitModel,
} from '../models';
import {
  asyncHandler,
  generateId,
  generateAttendanceId,
  HttpError,
  normalizeEmail,
  normalizeKey,
  normalizePhone,
  nowIso,
  parseOrThrow,
  sha256,
} from '../http';
import {
  createSession,
  hashPassword,
  resolveSession,
  signApplicantChatToken,
  verifyApplicantChatToken,
  verifyConstantTime,
  verifyPassword,
} from '../auth';
import {
  applicationAccessSchema,
  applicationChatMessageSchema,
  applicationSchema,
  attendanceCreateSchema,
  attendanceMemberMatchSchema,
  bootstrapAdminSchema,
  contactSchema,
  adminLoginSchema,
  adminRegisterSchema,
} from '../validation';
import { appendAuditLog, getSettings } from '../store';
import { getAdminNotificationEmail, sendApplicationReceivedEmail, sendNewChatMessageEmail } from '../email';
import { publishApplicationMessage } from '../realtime';
import { isAdminRegistrationOpen } from '../registration';
import { ensureDefaultAdminRoles, getAdminPermissions } from '../roles';
import { sanitizePublicMemberProfile } from '../../src/utils/cmsHelpers';
import { renderNewsSharePage } from '../newsSharePage';
import { getPublicSiteUrl } from '../siteUrl';
import type { Language, MemberProfile, NewsArticle } from '../../src/types/foundation';

const router = Router();

function applicantTokenFromRequest(req: { get: (name: string) => string | undefined }): string | null {
  const header = req.get('authorization');
  if (!header?.startsWith('Bearer ')) return null;
  return header.slice('Bearer '.length).trim() || null;
}

function requireApplicantApplication(
  req: { get: (name: string) => string | undefined },
  applicationId: string
): string {
  const token = applicantTokenFromRequest(req);
  const claims = token ? verifyApplicantChatToken(token) : null;
  if (!claims || claims.applicationId !== applicationId) {
    throw new HttpError(401, 'Application chat access is missing or expired');
  }
  return claims.applicationId;
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function sitemapLastmod(value?: string): string | undefined {
  if (!value) return undefined;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? undefined : parsed.toISOString();
}

function absoluteImageUrl(origin: string, value?: string): string | undefined {
  if (!value) return undefined;
  if (/^https?:\/\//i.test(value)) return value;
  return `${origin}${value.startsWith('/') ? '' : '/'}${value}`;
}

interface SitemapEntry {
  path: string;
  changefreq: string;
  priority: string;
  lastmod?: string;
  imageUrl?: string;
}

router.get('/robots.txt', (_req, res) => {
  const baseUrl = getPublicSiteUrl();
  const lines = [
    'User-agent: *',
    'Allow: /',
    'Disallow: /admin/',
    'Disallow: /api/',
    `Sitemap: ${baseUrl}/sitemap.xml`,
  ]
    .filter(Boolean)
    .join('\n');
  res.type('text/plain').send(lines);
});

router.get(
  '/sitemap.xml',
  asyncHandler(async (req, res) => {
    const origin = getPublicSiteUrl();

    const [programs, news, opportunities] = await Promise.all([
      ProgramModel.find({
        approvedByBoard: true,
        approvalStatus: { $in: ['approved_active', 'approved_upcoming'] },
      })
        .select('slug updatedAt imageUrl')
        .lean(),
      NewsModel.find({ status: 'published' })
        .select('slug publishedAt updatedAt imageUrl')
        .lean(),
      OpportunityModel.find({ status: { $ne: 'draft' } })
        .select('slug updatedAt createdAt')
        .lean(),
    ]);

    const staticEntries: SitemapEntry[] = [
      { path: '/', changefreq: 'weekly', priority: '1.0' },
      { path: '/about', changefreq: 'monthly', priority: '0.8' },
      { path: '/what-we-do', changefreq: 'monthly', priority: '0.9' },
      { path: '/what-we-do/youth-database', changefreq: 'monthly', priority: '0.8' },
      { path: '/what-we-do/youth-development', changefreq: 'monthly', priority: '0.8' },
      { path: '/what-we-do/leadership', changefreq: 'monthly', priority: '0.8' },
      { path: '/what-we-do/investment', changefreq: 'monthly', priority: '0.8' },
      { path: '/what-we-do/achievements', changefreq: 'monthly', priority: '0.8' },
      { path: '/programs', changefreq: 'weekly', priority: '0.9' },
      { path: '/impact', changefreq: 'monthly', priority: '0.8' },
      { path: '/gallery', changefreq: 'weekly', priority: '0.6' },
      { path: '/opportunities', changefreq: 'daily', priority: '0.9' },
      { path: '/news', changefreq: 'daily', priority: '0.9' },
      { path: '/get-involved', changefreq: 'monthly', priority: '0.9' },
      { path: '/application-status', changefreq: 'monthly', priority: '0.6' },
      { path: '/member', changefreq: 'monthly', priority: '0.5' },
      { path: '/attendance', changefreq: 'monthly', priority: '0.5' },
      { path: '/contact', changefreq: 'yearly', priority: '0.6' },
      { path: '/privacy-policy', changefreq: 'yearly', priority: '0.3' },
      { path: '/terms-of-use', changefreq: 'yearly', priority: '0.3' },
      { path: '/data-protection', changefreq: 'yearly', priority: '0.3' },
    ];

    const dynamicEntries: SitemapEntry[] = [
      ...programs.map((program) => ({
        path: `/programs/${program.slug}`,
        changefreq: 'monthly',
        priority: '0.7',
        lastmod: sitemapLastmod(program.updatedAt),
        imageUrl: absoluteImageUrl(origin, program.imageUrl),
      })),
      ...news.map((article) => ({
        path: `/news/${article.slug}`,
        changefreq: 'monthly',
        priority: '0.7',
        lastmod: sitemapLastmod(article.updatedAt || article.publishedAt),
        imageUrl: absoluteImageUrl(origin, article.imageUrl),
      })),
      ...opportunities.map((opportunity) => ({
        path: `/opportunities/${opportunity.slug}`,
        changefreq: 'weekly',
        priority: '0.7',
        lastmod: sitemapLastmod(opportunity.updatedAt || opportunity.createdAt),
      })),
    ];

    const urls = [...staticEntries, ...dynamicEntries]
      .map((entry) => {
        const parts = [
          `<loc>${escapeXml(`${origin}${entry.path}`)}</loc>`,
          entry.lastmod ? `<lastmod>${escapeXml(entry.lastmod)}</lastmod>` : '',
          `<changefreq>${entry.changefreq}</changefreq>`,
          `<priority>${entry.priority}</priority>`,
          entry.imageUrl
            ? `<image:image><image:loc>${escapeXml(entry.imageUrl)}</image:loc></image:image>`
            : '',
        ];
        return `<url>${parts.join('')}</url>`;
      })
      .join('');

    res
      .set('Cache-Control', 'public, max-age=3600, s-maxage=86400')
      .type('application/xml')
      .send(
        `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">${urls}</urlset>`
      );
  })
);

router.get('/api/health', asyncHandler(async (_req, res) => {
  res.json({ status: 'ok', timestamp: nowIso() });
}));

router.get('/api/ready', asyncHandler(async (_req, res) => {
  const databaseReady = mongoose.connection.readyState === 1;
  res
    .status(databaseReady ? 200 : 503)
    .set('Cache-Control', 'no-store')
    .json({
      status: databaseReady ? 'ready' : 'not_ready',
      database: databaseReady ? 'connected' : 'disconnected',
      timestamp: nowIso(),
    });
}));

router.get(
  '/api/public/share/news/:slug',
  asyncHandler(async (req, res) => {
    const article = await NewsModel.findOne({
      slug: req.params.slug,
      status: 'published',
    }).lean();
    if (!article) throw new HttpError(404, 'News article not found');

    const language: Language = req.query.lang === 'rw' ? 'rw' : 'en';
    res
      .set('Cache-Control', 'no-store')
      .set('Vary', 'User-Agent')
      .type('html')
      .send(renderNewsSharePage(article as NewsArticle, language));
  })
);

router.post(
  '/api/attendance/match',
  asyncHandler(async (req, res) => {
    const payload = parseOrThrow(attendanceMemberMatchSchema, req.body);
    const phoneNormalized = normalizePhone(payload.phone);
    if (phoneNormalized.length < 8) {
      throw new HttpError(400, 'Enter a valid phone number');
    }

    const member = await MemberModel.findOne({ phoneNormalized }).select('id fullName').lean();
    res.json({
      matched: Boolean(member && normalizeKey(member.fullName) === normalizeKey(payload.fullName)),
    });
  })
);

router.get(
  '/api/public/meetings',
  asyncHandler(async (_req, res) => {
    const meetings = await MeetingModel.find({
      status: { $ne: 'cancelled' },
    }).sort({ meetingDate: -1, createdAt: -1 });
    res.json({ meetings });
  })
);

router.post(
  '/api/attendance',
  asyncHandler(async (req, res) => {
    const payload = parseOrThrow(attendanceCreateSchema, req.body);
    const meeting = await MeetingModel.findOne({
      id: payload.meetingId,
      status: { $ne: 'cancelled' },
    });
    if (!meeting) throw new HttpError(404, 'Meeting not found');

    const phoneNormalized = normalizePhone(payload.phone);
    if (phoneNormalized.length < 8) {
      throw new HttpError(400, 'Enter a valid phone number');
    }

    const member = await MemberModel.findOne({ phoneNormalized }).select('id fullName');
    const matchingMember =
      member && normalizeKey(member.fullName) === normalizeKey(payload.fullName) ? member : null;
    const existing = await AttendanceModel.findOne({
      meetingId: meeting.id,
      phoneNormalized,
    });
    if (existing) {
      throw new HttpError(409, 'This phone number has already been registered for this meeting');
    }

    try {
      const attendance = await AttendanceModel.create({
        ...payload,
        id: generateAttendanceId(),
        ...(matchingMember ? { memberId: matchingMember.id } : {}),
        meetingId: meeting.id,
        meetingTitle: meeting.title,
        meetingDate: meeting.meetingDate,
        phoneNormalized,
        submittedAt: nowIso(),
      });
      res.status(201).json(attendance);
    } catch (error) {
      if ((error as { code?: number }).code === 11000) {
        throw new HttpError(409, 'This phone number has already been registered for this meeting');
      }
      throw error;
    }
  })
);

router.get(
  '/api/public/bootstrap',
  asyncHandler(async (_req, res) => {
    const [
      pages,
      programs,
      projects,
      news,
      opportunities,
      partners,
      media,
      settings,
      publicMemberDocs,
      teamUnits,
    ] = await Promise.all([
      PageModel.find({ status: 'published' }).sort({ updatedAt: -1 }),
      ProgramModel.find({
        approvedByBoard: true,
        approvalStatus: { $in: ['approved_active', 'approved_upcoming'] },
      }).sort({ updatedAt: -1 }),
      ProjectModel.find({ verified: true }).sort({ createdAt: -1 }),
      NewsModel.find({ status: 'published' }).sort({ publishedAt: -1 }),
      OpportunityModel.find({ status: { $ne: 'draft' } }).sort({ deadline: 1 }),
      PartnerModel.find().sort({ createdAt: -1 }),
      MediaModel.find().sort({ createdAt: -1 }),
      SettingModel.findOne({ key: 'global' }),
      MemberModel.find({ status: 'approved', 'visibility.profilePublic': true }).sort({
        createdAt: -1,
      }),
      TeamUnitModel.find({ active: true }).sort({ sortOrder: 1, createdAt: 1 }),
    ]);

    const publicMembers = publicMemberDocs
      .map((member) => sanitizePublicMemberProfile(member.toJSON() as unknown as MemberProfile))
      .filter((member): member is NonNullable<typeof member> => member !== null);

    res.json({
      pages,
      programs,
      projects,
      news,
      opportunities,
      partners,
      media,
      settings,
      publicMembers,
      teamUnits,
      stats: {
        approvedActiveProgramsCount: programs.filter(
          (program) => program.approvalStatus === 'approved_active'
        ).length,
        approvedUpcomingProgramsCount: programs.filter(
          (program) => program.approvalStatus === 'approved_upcoming'
        ).length,
        publishedNewsCount: news.length,
        openOpportunitiesCount: opportunities.filter((opportunity) => opportunity.status === 'open')
          .length,
        verifiedProjectsCount: projects.length,
        verifiedPartnersCount: partners.filter((partner) => partner.verifiedStatus === 'verified')
          .length,
      },
    });
  })
);

router.post(
  '/api/contact',
  asyncHandler(async (req, res) => {
    const payload = parseOrThrow(contactSchema, req.body);
    const email = normalizeEmail(payload.email);
    const dedupeKey = sha256(
      [
        email,
        payload.inquiryType,
        normalizeKey(payload.subject),
        normalizeKey(payload.message),
      ].join('|')
    );

    if (await InquiryModel.exists({ dedupeKey })) {
      throw new HttpError(409, 'You have already submitted this inquiry', {
        code: 'DUPLICATE_SUBMISSION',
      });
    }

    const inquiry = await InquiryModel.create({
      id: generateId('inq'),
      ...payload,
      email,
      phone: payload.phone || undefined,
      status: 'new',
      createdAt: nowIso(),
      dedupeKey,
    });

    await appendAuditLog(
      email,
      'system',
      'INQUIRY_SUBMITTED',
      'inquiry',
      inquiry.id,
      `Contact inquiry (${payload.inquiryType}) received from ${payload.fullName}`
    );

    res.status(201).json({ id: inquiry.id, status: inquiry.status });
  })
);

router.post(
  '/api/membership/apply',
  asyncHandler(async (req, res) => {
    const payload = parseOrThrow(applicationSchema, req.body);
    const email = normalizeEmail(payload.email);
    const phoneNormalized = normalizePhone(payload.phone);

    if (phoneNormalized.length < 8) {
      throw new HttpError(400, 'Enter a valid phone number');
    }

    const existingActiveApplication = await ApplicationModel.exists({
      email,
      track: payload.track,
      status: { $in: ['pending', 'needs_info'] },
    });

    if (existingActiveApplication) {
      throw new HttpError(
        409,
        'An application for this email and track is already under review',
        { code: 'DUPLICATE_APPLICATION' }
      );
    }

    const dedupeKey = sha256(
      [
        email,
        payload.track,
        payload.memberCategory,
        payload.primaryPillar,
        normalizeKey(payload.motivation),
      ].join('|')
    );

    if (await ApplicationModel.exists({ dedupeKey })) {
      throw new HttpError(409, 'This application has already been submitted', {
        code: 'DUPLICATE_SUBMISSION',
      });
    }

    const application = await ApplicationModel.create({
      id: generateId('app'),
      ...payload,
      email,
      phoneNormalized: phoneNormalized || undefined,
      status: 'pending',
      submittedAt: nowIso(),
      dedupeKey,
    });

    await appendAuditLog(
      email,
      'system',
      'MEMBERSHIP_APPLIED',
      'application',
      application.id,
      `New ${payload.memberCategory} (${payload.track}) application from ${payload.fullName}`
    );

    void sendApplicationReceivedEmail(application);

    res.status(201).json({
      id: application.id,
      status: application.status,
      applicantToken: signApplicantChatToken(application.id),
    });
  })
);

router.post(
  '/api/public/applications/access',
  asyncHandler(async (req, res) => {
    const payload = parseOrThrow(applicationAccessSchema, req.body);
    const email = normalizeEmail(payload.email);
    const application = await ApplicationModel.findOne({ id: payload.id.trim(), email });
    if (!application) {
      throw new HttpError(404, 'No application matches that reference and email address');
    }

    res.json({
      applicantToken: signApplicantChatToken(application.id),
      application: {
        id: application.id,
        fullName: application.fullName,
        track: application.track,
        status: application.status,
        submittedAt: application.submittedAt,
      },
    });
  })
);

router.get(
  '/api/public/applications/:id/messages',
  asyncHandler(async (req, res) => {
    const applicationId = requireApplicantApplication(req, req.params.id);
    const application = await ApplicationModel.findOne({ id: applicationId });
    if (!application) throw new HttpError(404, 'Application not found');

    const messages = await ApplicationMessageModel.find({ applicationId })
      .sort({ createdAt: 1 })
      .limit(300);

    await ApplicationMessageModel.updateMany(
      { applicationId, sender: 'admin', readByApplicantAt: { $exists: false } },
      { $set: { readByApplicantAt: nowIso() } }
    );

    res.json({
      messages,
      application: {
        id: application.id,
        fullName: application.fullName,
        track: application.track,
        status: application.status,
        submittedAt: application.submittedAt,
      },
    });
  })
);

router.post(
  '/api/public/applications/:id/messages',
  asyncHandler(async (req, res) => {
    const applicationId = requireApplicantApplication(req, req.params.id);
    const payload = parseOrThrow(applicationChatMessageSchema, req.body);
    const application = await ApplicationModel.findOne({ id: applicationId });
    if (!application) throw new HttpError(404, 'Application not found');

    const message = await ApplicationMessageModel.create({
      id: generateId('msg'),
      applicationId,
      sender: 'applicant',
      senderName: application.fullName,
      body: payload.body,
      createdAt: nowIso(),
    });

    const realtimeMessage = {
      id: message.id,
      applicationId,
      sender: message.sender as 'applicant' | 'admin',
      senderName: message.senderName,
      body: message.body,
      createdAt: message.createdAt,
    };
    publishApplicationMessage(realtimeMessage);

    const adminEmail = getAdminNotificationEmail();
    if (adminEmail) {
      void sendNewChatMessageEmail({
        to: adminEmail,
        recipientName: 'Foundation team',
        application,
        message: realtimeMessage,
      });
    }

    res.status(201).json(message);
  })
);

router.get(
  '/api/auth/status',
  asyncHandler(async (req, res) => {
    const envPasscode = process.env.ADMIN_PASSCODE?.trim();
    const adminCount = await AdminModel.estimatedDocumentCount();
    const settings = await getSettings();
    const resolved = await resolveSession(req, 'admin').catch(() => null);
    const permissions = resolved ? await getAdminPermissions(resolved.payload.role) : [];

    res.json({
      adminConfigured: Boolean(envPasscode) || adminCount > 0,
      hasEnvPasscode: Boolean(envPasscode),
      registrationOpen: isAdminRegistrationOpen(settings?.adminRegistrationOpen),
      authenticated: Boolean(resolved),
      permissions,
      user: resolved
        ? {
            sub: resolved.payload.sub,
            email: resolved.payload.email,
            name: resolved.payload.name,
            role: resolved.payload.role,
            permissions,
          }
        : null,
    });
  })
);

router.post(
  '/api/auth/bootstrap-admin',
  asyncHandler(async (req, res) => {
    const envPasscode = process.env.ADMIN_PASSCODE?.trim();
    const adminCount = await AdminModel.estimatedDocumentCount();

    if (envPasscode || adminCount > 0) {
      throw new HttpError(409, 'Administrator credentials are already configured');
    }

    await ensureDefaultAdminRoles();
    const payload = parseOrThrow(bootstrapAdminSchema, req.body);
    const email = normalizeEmail(payload.email);
    const passwordHash = await hashPassword(payload.password);

    const admin = await AdminModel.create({
      id: generateId('adm'),
      name: payload.name,
      email,
      role: 'admin',
      passwordHash,
      createdAt: nowIso(),
    });

    await appendAuditLog(
      admin.email,
      'admin',
      'ADMIN_CLAIMED',
      'admin',
      admin.id,
      'Primary institutional administrator account claimed'
    );

    const session = await createSession(
      { id: admin.id, email: admin.email, name: admin.name, role: 'admin' },
      'admin',
      req,
      res
    );

    const permissions = await getAdminPermissions('admin');

    res.status(201).json({
      token: session.token,
      csrfToken: session.csrfToken,
      expiresAt: session.expiresAt,
      permissions,
      user: { sub: admin.id, email: admin.email, name: admin.name, role: 'admin', permissions },
    });
  })
);

router.post(
  '/api/auth/register-admin',
  asyncHandler(async (req, res) => {
    const settings = await getSettings();
    if (!isAdminRegistrationOpen(settings?.adminRegistrationOpen)) {
      throw new HttpError(403, 'Administrator registration is currently closed');
    }

    const payload = parseOrThrow(adminRegisterSchema, req.body);
    const registrationPasscode = process.env.ADMIN_REGISTRATION_PASSCODE?.trim();
    if (registrationPasscode && !verifyConstantTime(payload.passcode || '', registrationPasscode)) {
      throw new HttpError(403, 'A valid administrator registration passcode is required');
    }

    await ensureDefaultAdminRoles();
    const email = normalizeEmail(payload.email);
    if (await AdminModel.exists({ email })) {
      throw new HttpError(409, 'An administrator with this email already exists');
    }

    const adminCount = await AdminModel.estimatedDocumentCount();
    const role = adminCount === 0 ? 'admin' : 'reviewer';
    const admin = await AdminModel.create({
      id: generateId('adm'),
      name: payload.name,
      email,
      role,
      status: 'active',
      passwordHash: await hashPassword(payload.password),
      createdAt: nowIso(),
      lastLoginAt: nowIso(),
    });

    await appendAuditLog(
      admin.email,
      'admin',
      'ADMIN_REGISTERED',
      'admin',
      admin.id,
      adminCount === 0
        ? 'Primary administrator account registered publicly'
        : 'Administrator account registered with the default reviewer role'
    );

    const session = await createSession(
      { id: admin.id, email: admin.email, name: admin.name, role: admin.role },
      'admin',
      req,
      res
    );
    const permissions = await getAdminPermissions(admin.role);

    res.status(201).json({
      token: session.token,
      csrfToken: session.csrfToken,
      expiresAt: session.expiresAt,
      permissions,
      user: {
        sub: admin.id,
        email: admin.email,
        name: admin.name,
        role: admin.role,
        permissions,
      },
    });
  })
);

router.post(
  '/api/auth/login',
  asyncHandler(async (req, res) => {
    const payload = parseOrThrow(adminLoginSchema, req.body);
    const envPasscode = process.env.ADMIN_PASSCODE?.trim();

    if (envPasscode) {
      if (!verifyConstantTime(payload.password, envPasscode)) {
        throw new HttpError(401, 'Invalid administrator credentials');
      }

      const email = payload.email ? normalizeEmail(payload.email) : 'admin@youthevertaskforce.org';
      const session = await createSession(
        { id: 'env-admin', email, name: 'Foundation Administrator', role: 'admin' },
        'admin',
        req,
        res
      );
      const permissions = await getAdminPermissions('admin');

      res.json({
        token: session.token,
        csrfToken: session.csrfToken,
        expiresAt: session.expiresAt,
        permissions,
        user: {
          sub: 'env-admin',
          email,
          name: 'Foundation Administrator',
          role: 'admin',
          permissions,
        },
      });
      return;
    }

    if (!payload.email) {
      throw new HttpError(400, 'Administrator email is required');
    }

    const email = normalizeEmail(payload.email);
    const admin = await AdminModel.findOne({ email }).select(
      '+passwordHash +failedLoginAttempts +lockedUntil'
    );

    if (!admin) {
      throw new HttpError(401, 'Invalid administrator email or password');
    }

    if (admin.lockedUntil && admin.lockedUntil.getTime() > Date.now()) {
      throw new HttpError(423, 'Account temporarily locked. Try again later.');
    }

    if (!(await verifyPassword(payload.password, admin.passwordHash))) {
      admin.failedLoginAttempts = (admin.failedLoginAttempts || 0) + 1;
      if (admin.failedLoginAttempts >= 5) {
        admin.lockedUntil = new Date(Date.now() + 15 * 60 * 1000);
      }
      await admin.save();
      throw new HttpError(401, 'Invalid administrator email or password');
    }

    if (admin.status === 'suspended') {
      throw new HttpError(403, 'This administrator account is suspended');
    }

    admin.failedLoginAttempts = 0;
    admin.lockedUntil = null;
    admin.lastLoginAt = nowIso();
    await admin.save();

    const session = await createSession(
      { id: admin.id, email: admin.email, name: admin.name, role: admin.role },
      'admin',
      req,
      res
    );
    const permissions = await getAdminPermissions(admin.role);

    res.json({
      token: session.token,
      csrfToken: session.csrfToken,
      expiresAt: session.expiresAt,
      permissions,
      user: {
        sub: admin.id,
        email: admin.email,
        name: admin.name,
        role: admin.role,
        permissions,
      },
    });
  })
);

export default router;
