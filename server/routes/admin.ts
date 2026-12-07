import { Router } from 'express';
import multer from 'multer';
import {
  AdminModel,
  AdminRoleModel,
  ApplicationMessageModel,
  ApplicationModel,
  AuditLogModel,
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
  TeamUnitModel,
} from '../models';
import {
  asyncHandler,
  generateId,
  getMaxUploadBytes,
  HttpError,
  normalizeEmail,
  normalizePhone,
  nowIso,
  parseOrThrow,
  todayIso,
} from '../http';
import {
  hashPassword,
  requireAuth,
  requireRoutePermission,
  revokeAllUserSessions,
  revokeSessionFromRequest,
  type AuthedRequest,
} from '../auth';
import { appendAuditLog, assertUniqueTitle, getSettings, uniqueSlug } from '../store';
import { isAdminRegistrationOpen } from '../registration';
import {
  adminRoleExists,
  ensureDefaultAdminRoles,
  getAdminPermissions,
  hasAdminPermission,
  listAdminRoles,
  toRoleId,
} from '../roles';
import { deleteCloudinaryImage, isCloudinaryConfigured, uploadImageBuffer } from '../cloudinary';
import { sendApplicationStatusEmail, sendNewChatMessageEmail } from '../email';
import { publishApplicationMessage, publishApplicationUpdated } from '../realtime';
import {
  adminRoleCreateSchema,
  adminRoleUpdateSchema,
  adminUserCreateSchema,
  adminUserUpdateSchema,
  applicationChatMessageSchema,
  applicationReviewSchema,
  inquiryUpdateSchema,
  mediaCreateSchema,
  mediaUpdateSchema,
  memberAdminUpdateSchema,
  memberAdminCreateSchema,
  newsCreateSchema,
  newsUpdateSchema,
  opportunityCreateSchema,
  opportunityUpdateSchema,
  pageCreateSchema,
  pageUpdateSchema,
  teamUnitCreateSchema,
  teamUnitUpdateSchema,
  partnerCreateSchema,
  partnerUpdateSchema,
  programCreateSchema,
  programUpdateSchema,
  projectCreateSchema,
  projectUpdateSchema,
  settingsUpdateSchema,
  meetingCreateSchema,
  meetingUpdateSchema,
} from '../validation';
import { DEFAULT_MEMBER_VISIBILITY } from '../../src/utils/cmsHelpers';

const router = Router();

router.post(
  '/api/admin/logout',
  asyncHandler(async (req, res) => {
    await revokeSessionFromRequest(req, res, 'admin');
    res.json({ loggedOut: true });
  })
);

router.use('/api/admin', requireAuth('admin'));
router.use('/api/admin', requireRoutePermission());

function isSafeMediaUrl(value: string): boolean {
  const url = value.trim();
  return (
    url.startsWith('/') ||
    url.startsWith('https://') ||
    url.startsWith('http://') ||
    /^data:image\/(png|jpeg|jpg|webp);base64,/i.test(url)
  );
}

async function resolveSlug(
  Model: Parameters<typeof uniqueSlug>[0],
  input: string,
  excludeId?: string
): Promise<string> {
  return uniqueSlug(Model, input, excludeId);
}

router.get(
  '/api/admin/overview',
  asyncHandler(async (req, res) => {
    const auth = (req as AuthedRequest).auth!;
    const permissions = await getAdminPermissions(auth.role);
    const can = (permission: Parameters<typeof hasAdminPermission>[1]) =>
      hasAdminPermission(permissions, permission);

    const [pages, programs, projects, news, opportunities, partners, media, teamUnits, members, applications, inquiries, meetings, attendance, auditLogs, settings, admins, roles] =
      await Promise.all([
        PageModel.find().sort({ updatedAt: -1 }),
        ProgramModel.find().sort({ updatedAt: -1 }),
        ProjectModel.find().sort({ createdAt: -1 }),
        NewsModel.find().sort({ publishedAt: -1 }),
        OpportunityModel.find().sort({ createdAt: -1 }),
        PartnerModel.find().sort({ createdAt: -1 }),
        MediaModel.find().sort({ createdAt: -1 }),
        TeamUnitModel.find().sort({ sortOrder: 1, createdAt: 1 }),
        MemberModel.find().select('+passwordHash').sort({ createdAt: -1 }),
        ApplicationModel.find().sort({ submittedAt: -1 }),
        InquiryModel.find().sort({ createdAt: -1 }),
        MeetingModel.find().sort({ meetingDate: -1, createdAt: -1 }),
        AttendanceModel.find().sort({ meetingDate: -1, submittedAt: -1 }),
        AuditLogModel.find().sort({ timestamp: -1 }).limit(50),
        getSettings(),
        AdminModel.find().sort({ createdAt: 1 }),
        listAdminRoles(),
      ]);
    const adminSettings = settings
      ? {
          ...settings.toObject(),
          adminRegistrationOpen: isAdminRegistrationOpen(settings.adminRegistrationOpen),
          adminRegistrationLockedByEnv: process.env.ADMIN_REGISTRATION_OPEN === 'false',
        }
      : null;
    const memberProfiles = members.map((member) => ({
      ...member.toJSON(),
      accountRegistered: Boolean(member.passwordHash),
      registeredAt: member.registeredAt || (member.passwordHash ? member.createdAt : undefined),
    }));

    res.json({
      pages: can('content.pages') ? pages : [],
      programs: can('content.programs') ? programs : [],
      projects: can('content.projects') ? projects : [],
      news: can('content.news') ? news : [],
      opportunities: can('content.opportunities') ? opportunities : [],
      partners: can('partners.manage') ? partners : [],
      media: can('media.manage') ? media : [],
      teamUnits: can('content.pages') ? teamUnits : [],
      members: can('members.manage') ? memberProfiles : [],
      applications: can('applications.review') ? applications : [],
      inquiries: can('inquiries.manage') ? inquiries : [],
      meetings: can('meetings.manage') ? meetings : [],
      attendance: can('meetings.manage') ? attendance : [],
      auditLogs: can('audit.view') || can('admins.manage') ? auditLogs : [],
      settings: can('settings.manage') ? adminSettings : null,
      admins: can('admins.manage') ? admins : [],
      roles: can('admins.manage') ? roles : [],
      permissions,
    });
  })
);

router.post(
  '/api/admin/meetings',
  asyncHandler(async (req, res) => {
    const auth = (req as AuthedRequest).auth!;
    const payload = parseOrThrow(meetingCreateSchema, req.body);
    const meeting = await MeetingModel.create({
      id: generateId('meeting'),
      ...payload,
      createdAt: nowIso(),
    });
    await appendAuditLog(auth.email, 'admin', 'MEETING_CREATED', 'meeting', meeting.id, `Created meeting: ${meeting.title}`);
    res.status(201).json(meeting);
  })
);

router.put(
  '/api/admin/meetings/:id',
  asyncHandler(async (req, res) => {
    const auth = (req as AuthedRequest).auth!;
    const payload = parseOrThrow(meetingUpdateSchema, req.body);
    const meeting = await MeetingModel.findOne({ id: req.params.id });
    if (!meeting) throw new HttpError(404, 'Meeting not found');
    meeting.set(payload);
    await meeting.save();
    await appendAuditLog(auth.email, 'admin', 'MEETING_UPDATED', 'meeting', meeting.id, `Updated meeting: ${meeting.title}`);
    res.json(meeting);
  })
);

router.delete(
  '/api/admin/meetings/:id',
  asyncHandler(async (req, res) => {
    const auth = (req as AuthedRequest).auth!;
    const meeting = await MeetingModel.findOneAndDelete({ id: req.params.id });
    if (!meeting) throw new HttpError(404, 'Meeting not found');
    await AttendanceModel.deleteMany({ meetingId: meeting.id });
    await appendAuditLog(auth.email, 'admin', 'MEETING_DELETED', 'meeting', meeting.id, `Deleted meeting: ${meeting.title}`);
    res.json({ deleted: true });
  })
);

router.delete(
  '/api/admin/attendance/:id',
  asyncHandler(async (req, res) => {
    const auth = (req as AuthedRequest).auth!;
    const attendance = await AttendanceModel.findOneAndDelete({ id: req.params.id });
    if (!attendance) throw new HttpError(404, 'Attendance record not found');
    await appendAuditLog(auth.email, 'admin', 'ATTENDANCE_DELETED', 'attendance', attendance.id, `Deleted attendance: ${attendance.fullName}`);
    res.json({ deleted: true });
  })
);

// Team units
router.post(
  '/api/admin/team-units',
  asyncHandler(async (req, res) => {
    const auth = (req as AuthedRequest).auth!;
    const payload = parseOrThrow(teamUnitCreateSchema, req.body);
    if (await TeamUnitModel.exists({ key: payload.key })) {
      throw new HttpError(409, 'A team unit with this key already exists');
    }
    const teamUnit = await TeamUnitModel.create({
      id: generateId('team'),
      ...payload,
      createdAt: nowIso(),
    });
    await appendAuditLog(auth.email, 'admin', 'TEAM_UNIT_CREATED', 'team-unit', teamUnit.id, `Created team unit: ${teamUnit.title.en}`);
    res.status(201).json(teamUnit);
  })
);

router.put(
  '/api/admin/team-units/:id',
  asyncHandler(async (req, res) => {
    const auth = (req as AuthedRequest).auth!;
    const payload = parseOrThrow(teamUnitUpdateSchema, req.body);
    const teamUnit = await TeamUnitModel.findOne({ id: req.params.id });
    if (!teamUnit) throw new HttpError(404, 'Team unit not found');
    if (payload.key && await TeamUnitModel.exists({ key: payload.key, id: { $ne: teamUnit.id } })) {
      throw new HttpError(409, 'A team unit with this key already exists');
    }
    teamUnit.set({ ...payload, updatedAt: nowIso() });
    await teamUnit.save();
    await appendAuditLog(auth.email, 'admin', 'TEAM_UNIT_UPDATED', 'team-unit', teamUnit.id, `Updated team unit: ${teamUnit.title.en}`);
    res.json(teamUnit);
  })
);

router.delete(
  '/api/admin/team-units/:id',
  asyncHandler(async (req, res) => {
    const auth = (req as AuthedRequest).auth!;
    const teamUnit = await TeamUnitModel.findOneAndDelete({ id: req.params.id });
    if (!teamUnit) throw new HttpError(404, 'Team unit not found');
    await appendAuditLog(auth.email, 'admin', 'TEAM_UNIT_DELETED', 'team-unit', teamUnit.id, `Deleted team unit: ${teamUnit.title.en}`);
    res.json({ deleted: true });
  })
);

// Pages
router.post(
  '/api/admin/pages',
  asyncHandler(async (req, res) => {
    const auth = (req as AuthedRequest).auth!;
    const payload = parseOrThrow(pageCreateSchema, req.body);
    await assertUniqueTitle(PageModel, payload.title.en);
    const slug = await resolveSlug(PageModel, payload.slug || payload.title.en);
    const page = await PageModel.create({
      id: generateId('page'),
      ...payload,
      slug,
      updatedAt: todayIso(),
    });
    await appendAuditLog(auth.email, 'admin', 'PAGE_CREATED', 'page', page.id, `Created page: ${page.title.en}`);
    res.status(201).json(page);
  })
);

router.put(
  '/api/admin/pages/:id',
  asyncHandler(async (req, res) => {
    const auth = (req as AuthedRequest).auth!;
    const payload = parseOrThrow(pageUpdateSchema, req.body);
    const page = await PageModel.findOne({ id: req.params.id });
    if (!page) throw new HttpError(404, 'Page not found');

    if (payload.title?.en) await assertUniqueTitle(PageModel, payload.title.en, page.id);
    const slug =
      payload.slug || payload.title?.en
        ? await resolveSlug(PageModel, payload.slug || payload.title?.en || page.slug, page.id)
        : page.slug;

    page.set({ ...payload, slug, updatedAt: todayIso() });
    await page.save();
    await appendAuditLog(auth.email, 'admin', 'PAGE_UPDATED', 'page', page.id, `Updated page: ${page.title.en}`);
    res.json(page);
  })
);

router.delete(
  '/api/admin/pages/:id',
  asyncHandler(async (req, res) => {
    const auth = (req as AuthedRequest).auth!;
    const page = await PageModel.findOneAndDelete({ id: req.params.id });
    if (!page) throw new HttpError(404, 'Page not found');
    await appendAuditLog(auth.email, 'admin', 'PAGE_DELETED', 'page', page.id, `Deleted page: ${page.title.en}`);
    res.json({ deleted: true });
  })
);

// Programs
router.post(
  '/api/admin/programs',
  asyncHandler(async (req, res) => {
    const auth = (req as AuthedRequest).auth!;
    const payload = parseOrThrow(programCreateSchema, req.body);
    await assertUniqueTitle(ProgramModel, payload.title.en);
    const slug = await resolveSlug(ProgramModel, payload.slug || payload.title.en);
    const program = await ProgramModel.create({
      id: generateId('prog'),
      ...payload,
      slug,
      updatedAt: todayIso(),
    });
    await appendAuditLog(
      auth.email,
      'admin',
      'PROGRAM_CREATED',
      'program',
      program.id,
      `Created program: ${program.title.en}`
    );
    res.status(201).json(program);
  })
);

router.put(
  '/api/admin/programs/:id',
  asyncHandler(async (req, res) => {
    const auth = (req as AuthedRequest).auth!;
    const payload = parseOrThrow(programUpdateSchema, req.body);
    const program = await ProgramModel.findOne({ id: req.params.id });
    if (!program) throw new HttpError(404, 'Program not found');

    if (payload.title?.en) await assertUniqueTitle(ProgramModel, payload.title.en, program.id);
    const slug =
      payload.slug || payload.title?.en
        ? await resolveSlug(ProgramModel, payload.slug || payload.title?.en || program.slug, program.id)
        : program.slug;

    program.set({ ...payload, slug, updatedAt: todayIso() });
    await program.save();
    await appendAuditLog(
      auth.email,
      'admin',
      'PROGRAM_UPDATED',
      'program',
      program.id,
      `Updated program: ${program.title.en}`
    );
    res.json(program);
  })
);

router.delete(
  '/api/admin/programs/:id',
  asyncHandler(async (req, res) => {
    const auth = (req as AuthedRequest).auth!;
    const program = await ProgramModel.findOneAndDelete({ id: req.params.id });
    if (!program) throw new HttpError(404, 'Program not found');
    await appendAuditLog(
      auth.email,
      'admin',
      'PROGRAM_DELETED',
      'program',
      program.id,
      `Deleted program: ${program.title.en}`
    );
    res.json({ deleted: true });
  })
);

// Projects
router.post(
  '/api/admin/projects',
  asyncHandler(async (req, res) => {
    const auth = (req as AuthedRequest).auth!;
    const payload = parseOrThrow(projectCreateSchema, req.body);
    await assertUniqueTitle(ProjectModel, payload.title.en);
    const slug = await resolveSlug(ProjectModel, payload.slug || payload.title.en);
    const project = await ProjectModel.create({
      id: generateId('proj'),
      ...payload,
      slug,
      createdAt: nowIso(),
      updatedAt: todayIso(),
    });
    await appendAuditLog(
      auth.email,
      'admin',
      'PROJECT_CREATED',
      'project',
      project.id,
      `Created project: ${project.title.en}`
    );
    res.status(201).json(project);
  })
);

router.put(
  '/api/admin/projects/:id',
  asyncHandler(async (req, res) => {
    const auth = (req as AuthedRequest).auth!;
    const payload = parseOrThrow(projectUpdateSchema, req.body);
    const project = await ProjectModel.findOne({ id: req.params.id });
    if (!project) throw new HttpError(404, 'Project not found');

    if (payload.title?.en) await assertUniqueTitle(ProjectModel, payload.title.en, project.id);
    const slug =
      payload.slug || payload.title?.en
        ? await resolveSlug(ProjectModel, payload.slug || payload.title?.en || project.slug, project.id)
        : project.slug;

    project.set({ ...payload, slug, updatedAt: todayIso() });
    await project.save();
    await appendAuditLog(
      auth.email,
      'admin',
      'PROJECT_UPDATED',
      'project',
      project.id,
      `Updated project: ${project.title.en}`
    );
    res.json(project);
  })
);

router.delete(
  '/api/admin/projects/:id',
  asyncHandler(async (req, res) => {
    const auth = (req as AuthedRequest).auth!;
    const project = await ProjectModel.findOneAndDelete({ id: req.params.id });
    if (!project) throw new HttpError(404, 'Project not found');
    await appendAuditLog(
      auth.email,
      'admin',
      'PROJECT_DELETED',
      'project',
      project.id,
      `Deleted project: ${project.title.en}`
    );
    res.json({ deleted: true });
  })
);

// News
router.post(
  '/api/admin/news',
  asyncHandler(async (req, res) => {
    const auth = (req as AuthedRequest).auth!;
    const payload = parseOrThrow(newsCreateSchema, req.body);
    await assertUniqueTitle(NewsModel, payload.title.en);
    const slug = await resolveSlug(NewsModel, payload.slug || payload.title.en);
    const article = await NewsModel.create({
      id: generateId('news'),
      ...payload,
      slug,
      author: payload.author || auth.name,
      publishedAt: payload.publishedAt || todayIso(),
      createdAt: nowIso(),
      updatedAt: todayIso(),
    });
    await appendAuditLog(
      auth.email,
      'admin',
      'NEWS_CREATED',
      'news',
      article.id,
      `Created article: ${article.title.en}`
    );
    res.status(201).json(article);
  })
);

router.put(
  '/api/admin/news/:id',
  asyncHandler(async (req, res) => {
    const auth = (req as AuthedRequest).auth!;
    const payload = parseOrThrow(newsUpdateSchema, req.body);
    const article = await NewsModel.findOne({ id: req.params.id });
    if (!article) throw new HttpError(404, 'Article not found');

    if (payload.title?.en) await assertUniqueTitle(NewsModel, payload.title.en, article.id);
    const slug =
      payload.slug || payload.title?.en
        ? await resolveSlug(NewsModel, payload.slug || payload.title?.en || article.slug, article.id)
        : article.slug;

    article.set({ ...payload, slug, updatedAt: todayIso() });
    await article.save();
    await appendAuditLog(
      auth.email,
      'admin',
      'NEWS_UPDATED',
      'news',
      article.id,
      `Updated article: ${article.title.en}`
    );
    res.json(article);
  })
);

router.delete(
  '/api/admin/news/:id',
  asyncHandler(async (req, res) => {
    const auth = (req as AuthedRequest).auth!;
    const article = await NewsModel.findOneAndDelete({ id: req.params.id });
    if (!article) throw new HttpError(404, 'Article not found');
    await appendAuditLog(
      auth.email,
      'admin',
      'NEWS_DELETED',
      'news',
      article.id,
      `Deleted article: ${article.title.en}`
    );
    res.json({ deleted: true });
  })
);

// Opportunities
router.post(
  '/api/admin/opportunities',
  asyncHandler(async (req, res) => {
    const auth = (req as AuthedRequest).auth!;
    const payload = parseOrThrow(opportunityCreateSchema, req.body);
    await assertUniqueTitle(OpportunityModel, payload.title.en);
    const slug = await resolveSlug(OpportunityModel, payload.slug || payload.title.en);
    const opportunity = await OpportunityModel.create({
      id: generateId('opp'),
      ...payload,
      slug,
      deadline: payload.deadline || todayIso(),
      createdAt: nowIso(),
      updatedAt: todayIso(),
    });
    await appendAuditLog(
      auth.email,
      'admin',
      'OPPORTUNITY_CREATED',
      'opportunity',
      opportunity.id,
      `Created opportunity: ${opportunity.title.en}`
    );
    res.status(201).json(opportunity);
  })
);

router.put(
  '/api/admin/opportunities/:id',
  asyncHandler(async (req, res) => {
    const auth = (req as AuthedRequest).auth!;
    const payload = parseOrThrow(opportunityUpdateSchema, req.body);
    const opportunity = await OpportunityModel.findOne({ id: req.params.id });
    if (!opportunity) throw new HttpError(404, 'Opportunity not found');

    if (payload.title?.en) {
      await assertUniqueTitle(OpportunityModel, payload.title.en, opportunity.id);
    }
    const slug =
      payload.slug || payload.title?.en
        ? await resolveSlug(
            OpportunityModel,
            payload.slug || payload.title?.en || opportunity.slug,
            opportunity.id
          )
        : opportunity.slug;

    opportunity.set({ ...payload, slug, updatedAt: todayIso() });
    await opportunity.save();
    await appendAuditLog(
      auth.email,
      'admin',
      'OPPORTUNITY_UPDATED',
      'opportunity',
      opportunity.id,
      `Updated opportunity: ${opportunity.title.en}`
    );
    res.json(opportunity);
  })
);

router.delete(
  '/api/admin/opportunities/:id',
  asyncHandler(async (req, res) => {
    const auth = (req as AuthedRequest).auth!;
    const opportunity = await OpportunityModel.findOneAndDelete({ id: req.params.id });
    if (!opportunity) throw new HttpError(404, 'Opportunity not found');
    await appendAuditLog(
      auth.email,
      'admin',
      'OPPORTUNITY_DELETED',
      'opportunity',
      opportunity.id,
      `Deleted opportunity: ${opportunity.title.en}`
    );
    res.json({ deleted: true });
  })
);

// Membership applications
router.patch(
  '/api/admin/applications/:id',
  asyncHandler(async (req, res) => {
    const auth = (req as AuthedRequest).auth!;
    const payload = parseOrThrow(applicationReviewSchema, req.body);
    const application = await ApplicationModel.findOne({ id: req.params.id });
    if (!application) throw new HttpError(404, 'Application not found');

    application.status = payload.status;
    application.reviewNotes = payload.reviewNotes;
    application.reviewedAt = nowIso();
    application.reviewedBy = auth.email;

    if (payload.status === 'approved' && ['member', 'mentor'].includes(application.track)) {
      let member = await MemberModel.findOne({ email: application.email });

      if (!member) {
        const phoneNormalized = normalizePhone(application.phone);
        const phoneTaken =
          phoneNormalized.length < 8 || Boolean(await MemberModel.exists({ phoneNormalized }));

        member = new MemberModel({
          id: generateId('mem'),
          fullName: application.fullName,
          email: application.email,
          phone: application.phone,
          ...(phoneTaken ? {} : { phoneNormalized }),
          district: application.district,
          headline: `${application.track === 'mentor' ? 'Mentor' : 'Member'} in the Youth Database`,
          bio: '',
          ageGroup: application.ageGroup || '',
          educationLevel: application.educationLevel || '',
          schoolUniversity: application.schoolUniversity || '',
          fieldOfStudy: application.fieldOfStudy || '',
          graduationYear: application.graduationYear || '',
          careerGoal: application.careerGoal || '',
          motivation: application.motivation,
          achievementsSummary: application.achievementsSummary || '',
          supportNeeds: application.supportNeeds || [],
          primaryPillar: application.primaryPillar,
          memberCategory: application.memberCategory,
          intellectualPropertyNote: application.intellectualPropertyNote || '',
          role: application.track === 'mentor' ? 'mentor' : 'member',
          status: 'approved',
          onboardingComplete: false,
          mentorExpertise: application.mentorExpertise || '',
          mentorExperience: application.mentorExperience || '',
          mentorAvailability: application.mentorAvailability || '',
          mentorOrganization: application.organization || '',
          education: application.schoolUniversity
            ? [{
              id: generateId('edu'),
              institution: application.schoolUniversity,
              qualification: 'Academic / Training Cohort',
              fieldOfStudy: application.fieldOfStudy,
              yearRange: application.graduationYear,
            }]
            : [],
          skills: (application.skills || application.mentorExpertise || '')
            .split(',')
            .map((skill: string) => skill.trim())
            .filter(Boolean),
          achievements: [],
          projects: [],
          certificates: [],
          recommendations: [],
          visibility: { ...DEFAULT_MEMBER_VISIBILITY },
          appliedOpportunityIds: [],
          passwordHash: null,
          createdAt: nowIso(),
        });
      } else {
        member.status = 'approved';
        if (application.track === 'mentor') {
          member.role = 'mentor';
          member.onboardingComplete = false;
          member.mentorExpertise = member.mentorExpertise || application.mentorExpertise || '';
          member.mentorExperience = member.mentorExperience || application.mentorExperience || '';
          member.mentorAvailability = member.mentorAvailability || application.mentorAvailability || '';
          member.mentorOrganization =
            member.mentorOrganization || application.organization || '';
        }
        member.schoolUniversity = member.schoolUniversity || application.schoolUniversity;
        member.fieldOfStudy = member.fieldOfStudy || application.fieldOfStudy;
        member.graduationYear = member.graduationYear || application.graduationYear;
        member.careerGoal = member.careerGoal || application.careerGoal;
        member.achievementsSummary =
          member.achievementsSummary || application.achievementsSummary;
        member.memberCategory = member.memberCategory || application.memberCategory;
        member.intellectualPropertyNote =
          member.intellectualPropertyNote || application.intellectualPropertyNote || '';
        member.updatedAt = nowIso();
      }

      await member.save();
      application.linkedMemberId = member.id;
    }

    await application.save();

    await appendAuditLog(
      auth.email,
      'admin',
      `APPLICATION_${payload.status.toUpperCase()}`,
      'application',
      application.id,
      `Application for ${application.fullName} marked ${payload.status}`
    );

    publishApplicationUpdated(application.id, {
      status: application.status,
      reviewedAt: application.reviewedAt,
      reviewNotes: application.reviewNotes,
    });
    void sendApplicationStatusEmail(application);

    res.json(application);
  })
);

router.get(
  '/api/admin/applications/:id/messages',
  asyncHandler(async (req, res) => {
    const application = await ApplicationModel.findOne({ id: req.params.id });
    if (!application) throw new HttpError(404, 'Application not found');

    const messages = await ApplicationMessageModel.find({
      applicationId: application.id,
    })
      .sort({ createdAt: 1 })
      .limit(300);

    await ApplicationMessageModel.updateMany(
      { applicationId: application.id, sender: 'applicant', readByAdminAt: { $exists: false } },
      { $set: { readByAdminAt: nowIso() } }
    );

    res.json({ messages });
  })
);

router.post(
  '/api/admin/applications/:id/messages',
  asyncHandler(async (req, res) => {
    const auth = (req as AuthedRequest).auth!;
    const payload = parseOrThrow(applicationChatMessageSchema, req.body);
    const application = await ApplicationModel.findOne({ id: req.params.id });
    if (!application) throw new HttpError(404, 'Application not found');

    const message = await ApplicationMessageModel.create({
      id: generateId('msg'),
      applicationId: application.id,
      sender: 'admin',
      senderName: auth.name || auth.email,
      body: payload.body,
      createdAt: nowIso(),
    });

    const realtimeMessage = {
      id: message.id,
      applicationId: application.id,
      sender: message.sender as 'applicant' | 'admin',
      senderName: message.senderName,
      body: message.body,
      createdAt: message.createdAt,
    };
    publishApplicationMessage(realtimeMessage);
    void sendNewChatMessageEmail({
      to: application.email,
      recipientName: application.fullName,
      application,
      message: realtimeMessage,
    });

    res.status(201).json(message);
  })
);

// Members
router.patch(
  '/api/admin/members/:id',
  asyncHandler(async (req, res) => {
    const auth = (req as AuthedRequest).auth!;
    const payload = parseOrThrow(memberAdminUpdateSchema, req.body);
    const member = await MemberModel.findOne({ id: req.params.id });
    if (!member) throw new HttpError(404, 'Member not found');
    let identityChanged = false;

    if (payload.email) {
      const email = normalizeEmail(payload.email);
      if (await MemberModel.exists({ email, id: { $ne: member.id } })) {
        throw new HttpError(409, 'A member account with this email already exists');
      }
      member.email = email;
      identityChanged = true;
    }
    if (payload.phone) {
      const phoneNormalized = normalizePhone(payload.phone);
      if (phoneNormalized.length < 8) throw new HttpError(400, 'Enter a valid phone number');
      if (await MemberModel.exists({ phoneNormalized, id: { $ne: member.id } })) {
        throw new HttpError(409, 'A member account with this phone number already exists');
      }
      const previousPhoneNormalized = normalizePhone(member.phone);
      if (previousPhoneNormalized !== phoneNormalized) {
        await AttendanceModel.updateMany(
          { phoneNormalized: previousPhoneNormalized },
          { $set: { memberId: member.id } }
        );
        identityChanged = true;
      }
      member.phone = payload.phone;
      member.phoneNormalized = phoneNormalized;
      await AttendanceModel.updateMany({ phoneNormalized }, { $set: { memberId: member.id } });
    }
    if (payload.fullName) member.fullName = payload.fullName;
    if (payload.district) member.district = payload.district;
    if (payload.headline !== undefined) member.headline = payload.headline;
    if (payload.bio !== undefined) member.bio = payload.bio;
    if (payload.status) member.status = payload.status;
    if (payload.role && payload.role !== member.role) {
      member.role = payload.role;
      identityChanged = true;
    }

    if (payload.verifyAchievementId) {
      const achievement = member.achievements.find(
        (item: { id: string }) => item.id === payload.verifyAchievementId
      );
      if (!achievement) throw new HttpError(404, 'Achievement not found');
      achievement.verified = true;
    }

    member.updatedAt = nowIso();
    await member.save();

    if (payload.status === 'suspended' || identityChanged) {
      await revokeAllUserSessions(member.id, 'member');
    }

    await appendAuditLog(
      auth.email,
      'admin',
      'MEMBER_REVIEWED',
      'member',
      member.id,
      `Updated member ${member.fullName} (${member.status})`
    );

    res.json(member);
  })
);

router.post(
  '/api/admin/members',
  asyncHandler(async (req, res) => {
    const auth = (req as AuthedRequest).auth!;
    const payload = parseOrThrow(memberAdminCreateSchema, req.body);
    const email = normalizeEmail(payload.email);
    const phoneNormalized = normalizePhone(payload.phone);
    if (phoneNormalized.length < 8) throw new HttpError(400, 'Enter a valid phone number');
    if (await MemberModel.exists({ $or: [{ email }, { phoneNormalized }] })) {
      throw new HttpError(409, 'A member account with this email or phone number already exists');
    }

    const member = await MemberModel.create({
      id: generateId('mem'),
      fullName: payload.fullName,
      email,
      passwordHash: await hashPassword(payload.password),
      phone: payload.phone,
      phoneNormalized,
      district: payload.district,
      role: payload.role,
      status: payload.status,
      onboardingComplete: false,
      education: [],
      skills: [],
      achievements: [],
      projects: [],
      certificates: [],
      recommendations: [],
      documents: [],
      visibility: { ...DEFAULT_MEMBER_VISIBILITY },
      appliedOpportunityIds: [],
      registeredAt: nowIso(),
      createdAt: nowIso(),
    });
    await appendAuditLog(auth.email, 'admin', 'MEMBER_CREATED', 'member', member.id, `Created member account for ${member.email}`);
    res.status(201).json(member);
  })
);

router.delete(
  '/api/admin/members/:id',
  asyncHandler(async (req, res) => {
    const auth = (req as AuthedRequest).auth!;
    const member = await MemberModel.findOneAndDelete({ id: req.params.id });
    if (!member) throw new HttpError(404, 'Member not found');
    await revokeAllUserSessions(member.id, 'member');
    await ApplicationModel.updateMany({ linkedMemberId: member.id }, { $unset: { linkedMemberId: '' } });
    await AttendanceModel.updateMany({ memberId: member.id }, { $unset: { memberId: '' } });
    await appendAuditLog(auth.email, 'admin', 'MEMBER_DELETED', 'member', member.id, `Deleted member account ${member.email}`);
    res.json({ deleted: true });
  })
);

// Partners
router.post(
  '/api/admin/partners',
  asyncHandler(async (req, res) => {
    const auth = (req as AuthedRequest).auth!;
    const payload = parseOrThrow(partnerCreateSchema, req.body);
    await assertUniqueTitle(PartnerModel, payload.name, undefined, 'name');
    const partner = await PartnerModel.create({
      id: generateId('part'),
      ...payload,
      createdAt: nowIso(),
      updatedAt: todayIso(),
    });
    await appendAuditLog(
      auth.email,
      'admin',
      'PARTNER_ADDED',
      'partner',
      partner.id,
      `Added partner: ${partner.name}`
    );
    res.status(201).json(partner);
  })
);

router.put(
  '/api/admin/partners/:id',
  asyncHandler(async (req, res) => {
    const auth = (req as AuthedRequest).auth!;
    const payload = parseOrThrow(partnerUpdateSchema, req.body);
    const partner = await PartnerModel.findOne({ id: req.params.id });
    if (!partner) throw new HttpError(404, 'Partner not found');

    if (payload.name) await assertUniqueTitle(PartnerModel, payload.name, partner.id, 'name');

    partner.set({ ...payload, updatedAt: todayIso() });
    await partner.save();
    await appendAuditLog(
      auth.email,
      'admin',
      'PARTNER_UPDATED',
      'partner',
      partner.id,
      `Updated partner: ${partner.name}`
    );
    res.json(partner);
  })
);

router.delete(
  '/api/admin/partners/:id',
  asyncHandler(async (req, res) => {
    const auth = (req as AuthedRequest).auth!;
    const partner = await PartnerModel.findOneAndDelete({ id: req.params.id });
    if (!partner) throw new HttpError(404, 'Partner not found');
    await appendAuditLog(
      auth.email,
      'admin',
      'PARTNER_DELETED',
      'partner',
      partner.id,
      `Deleted partner: ${partner.name}`
    );
    res.json({ deleted: true });
  })
);

// Media
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: getMaxUploadBytes() },
});

router.post(
  '/api/admin/media/upload',
  upload.single('image'),
  asyncHandler(async (req, res) => {
    const auth = (req as AuthedRequest).auth!;
    if (!req.file) throw new HttpError(400, 'An image file is required');

    const result = await uploadImageBuffer(req.file.buffer, req.file.mimetype);

    await appendAuditLog(
      auth.email,
      'admin',
      'MEDIA_UPLOADED',
      'media',
      result.publicId,
      `Uploaded image to Cloudinary: ${result.publicId}`
    );

    res.status(201).json(result);
  })
);

router.post(
  '/api/admin/media',
  asyncHandler(async (req, res) => {
    const auth = (req as AuthedRequest).auth!;
    const payload = parseOrThrow(mediaCreateSchema, req.body);

    if (!isSafeMediaUrl(payload.url)) {
      throw new HttpError(400, 'Unsupported media URL or image format');
    }

    const asset = await MediaModel.create({
      id: generateId('media'),
      ...payload,
      altText: {
        en: payload.altText.en || payload.title,
        rw: payload.altText.rw || payload.altText.en || payload.title,
      },
      createdAt: todayIso(),
      uploadedBy: auth.email,
    });

    await appendAuditLog(
      auth.email,
      'admin',
      'MEDIA_ADDED',
      'media',
      asset.id,
      `Added media asset: ${asset.title}`
    );
    res.status(201).json(asset);
  })
);

router.put(
  '/api/admin/media/:id',
  asyncHandler(async (req, res) => {
    const auth = (req as AuthedRequest).auth!;
    const payload = parseOrThrow(mediaUpdateSchema, req.body);
    const asset = await MediaModel.findOne({ id: req.params.id });
    if (!asset) throw new HttpError(404, 'Media asset not found');

    if (payload.url && !isSafeMediaUrl(payload.url)) {
      throw new HttpError(400, 'Unsupported media URL or image format');
    }

    asset.set(payload);
    await asset.save();
    await appendAuditLog(
      auth.email,
      'admin',
      'MEDIA_UPDATED',
      'media',
      asset.id,
      `Updated media asset: ${asset.title}`
    );
    res.json(asset);
  })
);

router.delete(
  '/api/admin/media/:id',
  asyncHandler(async (req, res) => {
    const auth = (req as AuthedRequest).auth!;
    const asset = await MediaModel.findOneAndDelete({ id: req.params.id });
    if (!asset) throw new HttpError(404, 'Media asset not found');

    if (asset.publicId && isCloudinaryConfigured()) {
      try {
        await deleteCloudinaryImage(asset.publicId);
      } catch (error) {
        console.error(`Failed to delete Cloudinary asset ${asset.publicId}:`, error);
      }
    }

    await appendAuditLog(
      auth.email,
      'admin',
      'MEDIA_DELETED',
      'media',
      asset.id,
      `Deleted media asset: ${asset.title}`
    );
    res.json({ deleted: true });
  })
);

// Inquiries
router.patch(
  '/api/admin/inquiries/:id',
  asyncHandler(async (req, res) => {
    const auth = (req as AuthedRequest).auth!;
    const payload = parseOrThrow(inquiryUpdateSchema, req.body);
    const inquiry = await InquiryModel.findOne({ id: req.params.id });
    if (!inquiry) throw new HttpError(404, 'Inquiry not found');

    if (payload.status) {
      inquiry.status = payload.status;
      if (payload.status === 'responded') inquiry.respondedAt = nowIso();
      await inquiry.save();
    }

    await appendAuditLog(
      auth.email,
      'admin',
      'INQUIRY_REVIEWED',
      'inquiry',
      inquiry.id,
      `Inquiry status set to ${inquiry.status}`
    );

    res.json(inquiry);
  })
);

// Settings
router.put(
  '/api/admin/settings',
  asyncHandler(async (req, res) => {
    const auth = (req as AuthedRequest).auth!;
    const payload = parseOrThrow(settingsUpdateSchema, req.body);
    const settings = await getSettings();
    if (!settings) throw new HttpError(500, 'Settings could not be loaded');
    if (
      payload.adminRegistrationOpen === true &&
      process.env.ADMIN_REGISTRATION_OPEN === 'false'
    ) {
      throw new HttpError(409, 'Administrator registration is disabled by environment configuration');
    }

    const registrationStateChanged =
      payload.adminRegistrationOpen !== undefined &&
      payload.adminRegistrationOpen !== settings.adminRegistrationOpen;

    if (payload.announcement) {
      settings.announcement = {
        ...settings.announcement,
        ...payload.announcement,
        text: { ...settings.announcement.text, ...(payload.announcement.text || {}) },
        ctaLabel: { ...settings.announcement.ctaLabel, ...(payload.announcement.ctaLabel || {}) },
      };
    }

    if (payload.socialLinks) {
      settings.socialLinks = { ...settings.socialLinks, ...payload.socialLinks };
    }

    if (payload.membershipRegistrationOpen !== undefined) {
      settings.membershipRegistrationOpen = payload.membershipRegistrationOpen;
    }
    if (payload.adminRegistrationOpen !== undefined) {
      settings.adminRegistrationOpen = payload.adminRegistrationOpen;
    }
    if (payload.contactEmail !== undefined) settings.contactEmail = payload.contactEmail;
    if (payload.contactPhone !== undefined) settings.contactPhone = payload.contactPhone;
    if (payload.address !== undefined) settings.address = payload.address;

    settings.updatedAt = todayIso();
    await settings.save();

    await appendAuditLog(
      auth.email,
      'admin',
      'SETTINGS_UPDATED',
      'settings',
      'global',
      registrationStateChanged
        ? `Public administrator registration ${payload.adminRegistrationOpen ? 'enabled' : 'disabled'}`
        : 'Updated site settings'
    );
    res.json(settings);
  })
);

// Administrator roles
router.get(
  '/api/admin/roles',
  asyncHandler(async (_req, res) => {
    res.json({ roles: await listAdminRoles() });
  })
);

router.post(
  '/api/admin/roles',
  asyncHandler(async (req, res) => {
    const auth = (req as AuthedRequest).auth!;
    await ensureDefaultAdminRoles();
    const payload = parseOrThrow(adminRoleCreateSchema, req.body);
    const id = toRoleId(payload.name);

    if (!id) throw new HttpError(400, 'Choose a role name with letters or numbers');
    if (await adminRoleExists(id)) {
      throw new HttpError(409, 'A role with this name already exists');
    }

    const role = await AdminRoleModel.create({
      id,
      name: payload.name,
      description: payload.description || '',
      permissions: payload.permissions,
      isSystem: false,
      createdAt: nowIso(),
      updatedAt: nowIso(),
    });

    await appendAuditLog(
      auth.email,
      'admin',
      'ADMIN_ROLE_CREATED',
      'admin-role',
      role.id,
      `Created administrator role ${role.name}`
    );

    res.status(201).json(role);
  })
);

router.put(
  '/api/admin/roles/:id',
  asyncHandler(async (req, res) => {
    const auth = (req as AuthedRequest).auth!;
    await ensureDefaultAdminRoles();
    const payload = parseOrThrow(adminRoleUpdateSchema, req.body);
    const role = await AdminRoleModel.findOne({ id: req.params.id });
    if (!role) throw new HttpError(404, 'Administrator role not found');

    if (role.id === 'admin') {
      throw new HttpError(400, 'The primary administrator role always has every permission');
    }

    if (payload.name) role.name = payload.name;
    if (payload.description !== undefined) role.description = payload.description;
    if (payload.permissions) role.permissions = payload.permissions;
    role.updatedAt = nowIso();
    await role.save();

    await appendAuditLog(
      auth.email,
      'admin',
      'ADMIN_ROLE_UPDATED',
      'admin-role',
      role.id,
      `Updated administrator role ${role.name}`
    );

    res.json(role);
  })
);

router.delete(
  '/api/admin/roles/:id',
  asyncHandler(async (req, res) => {
    const auth = (req as AuthedRequest).auth!;
    const role = await AdminRoleModel.findOne({ id: req.params.id });
    if (!role) throw new HttpError(404, 'Administrator role not found');
    if (role.isSystem || role.id === 'admin') {
      throw new HttpError(400, 'Built-in administrator roles cannot be deleted');
    }

    const inUse = await AdminModel.countDocuments({ role: role.id });
    if (inUse > 0) {
      throw new HttpError(409, 'Move administrators to another role before deleting this role');
    }

    await AdminRoleModel.deleteOne({ id: role.id });
    await appendAuditLog(
      auth.email,
      'admin',
      'ADMIN_ROLE_DELETED',
      'admin-role',
      role.id,
      `Deleted administrator role ${role.name}`
    );

    res.json({ deleted: true });
  })
);

// Administrator accounts
router.post(
  '/api/admin/users',
  asyncHandler(async (req, res) => {
    const auth = (req as AuthedRequest).auth!;
    await ensureDefaultAdminRoles();
    const payload = parseOrThrow(adminUserCreateSchema, req.body);
    const email = normalizeEmail(payload.email);

    if (!(await adminRoleExists(payload.role))) {
      throw new HttpError(400, 'Choose an existing administrator role');
    }

    if (await AdminModel.exists({ email })) {
      throw new HttpError(409, 'Administrator email already exists');
    }

    const admin = await AdminModel.create({
      id: generateId('adm'),
      name: payload.name,
      email,
      role: payload.role,
      status: 'active',
      passwordHash: await hashPassword(payload.password),
      createdAt: nowIso(),
    });

    await appendAuditLog(
      auth.email,
      'admin',
      'ADMIN_USER_CREATED',
      'admin',
      admin.id,
      `Added ${admin.role} account for ${admin.email}`
    );

    res.status(201).json(admin);
  })
);

router.patch(
  '/api/admin/users/:id',
  asyncHandler(async (req, res) => {
    const auth = (req as AuthedRequest).auth!;
    await ensureDefaultAdminRoles();
    const payload = parseOrThrow(adminUserUpdateSchema, req.body);
    const admin = await AdminModel.findOne({ id: req.params.id }).select('+passwordHash');
    if (!admin) throw new HttpError(404, 'Administrator not found');

    if (payload.role && !(await adminRoleExists(payload.role))) {
      throw new HttpError(400, 'Choose an existing administrator role');
    }

    const movingAwayFromPrimary =
      admin.role === 'admin' &&
      ((payload.role && payload.role !== 'admin') || payload.status === 'suspended');
    if (movingAwayFromPrimary) {
      const remainingAdmins = await AdminModel.countDocuments({
        role: 'admin',
        status: { $ne: 'suspended' },
        id: { $ne: admin.id },
      });
      if (remainingAdmins === 0) {
        throw new HttpError(400, 'At least one active primary administrator must remain');
      }
    }

    if (payload.email) {
      const email = normalizeEmail(payload.email);
      const emailOwner = await AdminModel.exists({ email, id: { $ne: admin.id } });
      if (emailOwner) throw new HttpError(409, 'Administrator email already exists');
      admin.email = email;
    }
    if (payload.name) admin.name = payload.name;
    if (payload.role) admin.role = payload.role;
    if (payload.status) admin.status = payload.status;
    if (payload.password) admin.passwordHash = await hashPassword(payload.password);

    await admin.save();

    if (payload.role || payload.status || payload.password) {
      await revokeAllUserSessions(admin.id, 'admin');
    }

    await appendAuditLog(
      auth.email,
      'admin',
      'ADMIN_USER_UPDATED',
      'admin',
      admin.id,
      `Updated administrator account ${admin.email}`
    );

    res.json(admin);
  })
);

router.delete(
  '/api/admin/users/:id',
  asyncHandler(async (req, res) => {
    const auth = (req as AuthedRequest).auth!;

    if (req.params.id === auth.sub) {
      throw new HttpError(400, 'You cannot remove your own administrator account');
    }

    const admin = await AdminModel.findOne({ id: req.params.id });
    if (!admin) throw new HttpError(404, 'Administrator not found');

    if (admin.role === 'admin') {
      const remainingAdmins = await AdminModel.countDocuments({
        role: 'admin',
        status: { $ne: 'suspended' },
        id: { $ne: admin.id },
      });
      if (remainingAdmins === 0) {
        throw new HttpError(400, 'At least one primary administrator must remain');
      }
    }

    await AdminModel.deleteOne({ id: admin.id });
    await revokeAllUserSessions(admin.id, 'admin');

    await appendAuditLog(
      auth.email,
      'admin',
      'ADMIN_USER_DELETED',
      'admin',
      admin.id,
      `Removed administrator account ${admin.email}`
    );

    res.json({ deleted: true });
  })
);

export default router;
