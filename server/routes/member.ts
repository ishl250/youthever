import { Router, type RequestHandler } from 'express';
import multer from 'multer';
import {
  AttendanceModel,
  MeetingModel,
  MemberModel,
  OpportunityApplicationModel,
  OpportunityModel,
} from '../models';
import {
  asyncHandler,
  generateAttendanceId,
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
  createSession,
  hashPassword,
  requireAuth,
  resolveSession,
  revokeSessionFromRequest,
  rotateCsrfToken,
  verifyPassword,
  type AuthedRequest,
} from '../auth';
import {
  memberAttendanceCreateSchema,
  memberLoginSchema,
  memberMediaUploadSchema,
  memberRegisterSchema,
  memberUpdateSchema,
} from '../validation';
import { appendAuditLog } from '../store';
import { deleteCloudinaryMemberFile, uploadMemberFileBuffer } from '../cloudinary';
import { DEFAULT_MEMBER_VISIBILITY } from '../../src/utils/cmsHelpers';
import type { MemberDocument, MemberProfile } from '../../src/types/foundation';

const router = Router();

const memberUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: getMaxUploadBytes() },
});

function toMemberJson(member: InstanceType<typeof MemberModel>): MemberProfile {
  return member.toJSON() as unknown as MemberProfile;
}

function hasCompleteOnboarding(profile: Partial<MemberProfile>): boolean {
  const commonFields = [
    profile.fullName,
    profile.phone,
    profile.district,
    profile.sector,
    profile.cell,
    profile.headline,
    profile.bio,
    profile.motivation,
  ];

  if (
    commonFields.some((value) => !value?.trim()) ||
    (profile.headline?.trim().length ?? 0) < 4 ||
    (profile.bio?.trim().length ?? 0) < 20 ||
    (profile.motivation?.trim().length ?? 0) < 20
  ) {
    return false;
  }

  if (profile.role === 'mentor') {
    return (
      (profile.mentorOrganization?.trim().length ?? 0) >= 2 &&
      (profile.mentorExpertise?.trim().length ?? 0) >= 3 &&
      Boolean(profile.mentorExperience?.trim()) &&
      (profile.mentorAvailability?.trim().length ?? 0) >= 3
    );
  }

  return Boolean(
    profile.ageGroup?.trim() &&
      profile.educationLevel?.trim() &&
      profile.schoolUniversity?.trim() &&
      profile.fieldOfStudy?.trim() &&
      profile.careerGoal?.trim() &&
      profile.achievementsSummary?.trim() &&
      profile.achievementsSummary.trim().length >= 5 &&
      /^\d{4}$/.test(profile.graduationYear ?? '') &&
      profile.primaryPillar &&
      profile.skills?.some((skill) => skill.trim()) &&
      profile.supportNeeds?.length
  );
}

const requireCompletedOnboarding: RequestHandler = asyncHandler(async (req, _res, next) => {
  const member = await MemberModel.findOne({ id: (req as AuthedRequest).auth!.sub });
  if (!member) {
    throw new HttpError(404, 'Member profile not found');
  }
  if (!member.onboardingComplete) {
    throw new HttpError(403, 'Complete onboarding before accessing member services');
  }
  next();
});

router.post(
  '/api/member/register',
  asyncHandler(async (req, res) => {
    const payload = parseOrThrow(memberRegisterSchema, req.body);
    const email = normalizeEmail(payload.email);
    const phoneNormalized = normalizePhone(payload.phone);

    if (phoneNormalized.length < 8) {
      throw new HttpError(400, 'Enter a valid phone number');
    }

    let member = await MemberModel.findOne({ email }).select('+passwordHash');

    if (member?.passwordHash) {
      throw new HttpError(409, 'An account with this email already exists');
    }

    if (member?.status === 'suspended') {
      throw new HttpError(403, 'This account is suspended. Please contact the foundation.');
    }

    const phoneOwner = await MemberModel.exists({
      phoneNormalized,
      ...(member ? { id: { $ne: member.id } } : {}),
    });
    if (phoneOwner) {
      throw new HttpError(409, 'An account with this phone number already exists');
    }

    const passwordHash = await hashPassword(payload.password);

    if (!member) {
      member = new MemberModel({
        id: generateId('mem'),
        fullName: payload.fullName,
        email,
        phone: payload.phone,
        phoneNormalized,
        district: payload.district,
        sector: payload.sector,
        cell: payload.cell,
        headline: '',
        bio: '',
        ageGroup: '',
        educationLevel: '',
        schoolUniversity: '',
        fieldOfStudy: '',
        graduationYear: '',
        careerGoal: '',
        achievementsSummary: '',
        supportNeeds: [],
        primaryPillar: 'youth-database',
        memberCategory: 'active_member',
        intellectualPropertyNote: '',
        role: payload.role,
        status: 'pending',
        onboardingComplete: false,
        education: [],
        skills: [],
        achievements: [],
        projects: [],
        certificates: [],
        recommendations: [],
        visibility: { ...DEFAULT_MEMBER_VISIBILITY },
        appliedOpportunityIds: [],
        passwordHash,
        onboardingConsentAt: nowIso(),
        registeredAt: nowIso(),
        createdAt: nowIso(),
      });
    } else {
      if (member.role !== payload.role) {
        throw new HttpError(400, 'Choose the role linked to your application');
      }
      member.set({
        fullName: payload.fullName,
        phone: payload.phone,
        phoneNormalized,
        district: payload.district,
        sector: payload.sector,
        cell: payload.cell,
        onboardingComplete: false,
        onboardingConsentAt: nowIso(),
        registeredAt: nowIso(),
        passwordHash,
        updatedAt: nowIso(),
      });
    }

    await member.save();
    await AttendanceModel.updateMany({ phoneNormalized }, { $set: { memberId: member.id } });

    await appendAuditLog(
      member.email,
      'member',
      member.createdAt === member.updatedAt ? 'MEMBER_ACCOUNT_ACTIVATED' : 'MEMBER_REGISTERED',
      'member',
      member.id,
      'Member account created in the Youth Database with a private-by-default profile'
    );

    const session = await createSession(
      { id: member.id, email: member.email, name: member.fullName, role: 'member' },
      'member',
      req,
      res
    );

    res.status(201).json({
      token: session.token,
      csrfToken: session.csrfToken,
      expiresAt: session.expiresAt,
      member: toMemberJson(member),
    });
  })
);

router.post(
  '/api/member/login',
  asyncHandler(async (req, res) => {
    const payload = parseOrThrow(memberLoginSchema, req.body);
    const email = normalizeEmail(payload.email);
    const member = await MemberModel.findOne({ email }).select(
      '+passwordHash +failedLoginAttempts +lockedUntil'
    );

    if (!member || !member.passwordHash) {
      throw new HttpError(401, 'Invalid member email or password');
    }

    if (member.lockedUntil && member.lockedUntil.getTime() > Date.now()) {
      throw new HttpError(423, 'Account temporarily locked. Try again later.');
    }

    if (!(await verifyPassword(payload.password, member.passwordHash))) {
      member.failedLoginAttempts = (member.failedLoginAttempts || 0) + 1;
      if (member.failedLoginAttempts >= 5) {
        member.lockedUntil = new Date(Date.now() + 15 * 60 * 1000);
      }
      await member.save();
      throw new HttpError(401, 'Invalid member email or password');
    }

    if (member.status === 'suspended') {
      throw new HttpError(403, 'This account is suspended. Please contact the foundation.');
    }

    member.failedLoginAttempts = 0;
    member.lockedUntil = null;
    member.lastLoginAt = nowIso();
    await member.save();

    const session = await createSession(
      { id: member.id, email: member.email, name: member.fullName, role: 'member' },
      'member',
      req,
      res
    );

    res.json({
      token: session.token,
      csrfToken: session.csrfToken,
      expiresAt: session.expiresAt,
      member: toMemberJson(member),
    });
  })
);

router.post(
  '/api/member/logout',
  asyncHandler(async (req, res) => {
    await revokeSessionFromRequest(req, res, 'member');
    res.json({ loggedOut: true });
  })
);

router.get(
  '/api/member/session',
  asyncHandler(async (req, res) => {
    const resolved = await resolveSession(req, 'member');
    if (!resolved) {
      res.json({ authenticated: false });
      return;
    }
    const member = await MemberModel.findOne({ id: resolved.payload.sub });
    res.set('Cache-Control', 'no-store');
    if (!member) {
      res.json({ authenticated: false });
      return;
    }
    const csrfToken =
      resolved.source === 'cookie'
        ? await rotateCsrfToken(res, 'member', resolved.session)
        : undefined;
    res.json({ authenticated: true, member: toMemberJson(member), csrfToken });
  })
);

router.get(
  '/api/member/me',
  requireAuth('member'),
  asyncHandler(async (req, res) => {
    const member = await MemberModel.findOne({ id: (req as AuthedRequest).auth!.sub });
    if (!member) {
      throw new HttpError(404, 'Member profile not found');
    }
    res.set('Cache-Control', 'no-store');
    res.json({ member: toMemberJson(member) });
  })
);

router.get(
  '/api/member/attendance',
  requireAuth('member'),
  requireCompletedOnboarding,
  asyncHandler(async (req, res) => {
    const member = await MemberModel.findOne({ id: (req as AuthedRequest).auth!.sub });
    if (!member) throw new HttpError(404, 'Member profile not found');

    const phoneNormalized = normalizePhone(member.phone);
    const records = await AttendanceModel.find({
      $or: [{ memberId: member.id }, { phoneNormalized }],
    })
      .select('id meetingId meetingTitle fullName employmentStatus phone village meetingDate submittedAt')
      .sort({ meetingDate: -1, submittedAt: -1 })
      .lean();

    res.set('Cache-Control', 'no-store');
    res.json({
      attendance: records.map((record) => ({
        id: record.id,
        meetingId: record.meetingId,
        meetingTitle: record.meetingTitle,
        fullName: record.fullName,
        employmentStatus: record.employmentStatus,
        phone: record.phone,
        location: record.village,
        date: record.meetingDate,
        submittedAt: record.submittedAt,
      })),
    });
  })
);

router.post(
  '/api/member/attendance',
  requireAuth('member'),
  requireCompletedOnboarding,
  asyncHandler(async (req, res) => {
    const member = await MemberModel.findOne({ id: (req as AuthedRequest).auth!.sub });
    if (!member) throw new HttpError(404, 'Member profile not found');

    const payload = parseOrThrow(memberAttendanceCreateSchema, req.body);

    const meeting = await MeetingModel.findOne({
      id: payload.meetingId,
      status: 'scheduled',
      meetingDate: { $gte: todayIso() },
    });
    if (!meeting) throw new HttpError(404, 'Meeting not found');

    const phoneNormalized = normalizePhone(member.phone);
    if (phoneNormalized.length < 8) {
      throw new HttpError(
        400,
        'Add a valid phone number to your profile before confirming attendance'
      );
    }

    const existing = await AttendanceModel.findOne({
      meetingId: meeting.id,
      phoneNormalized,
    });
    if (existing) {
      throw new HttpError(409, 'Attendance is already confirmed for this meeting');
    }

    const previousAttendance = await AttendanceModel.findOne({
      $or: [{ memberId: member.id }, { phoneNormalized }],
    }).sort({ meetingDate: -1, submittedAt: -1 });

    const age = payload.age ?? previousAttendance?.age;
    const village =
      payload.village ??
      previousAttendance?.village ??
      [member.cell, member.sector, member.district].filter(Boolean).join(', ');
    const education = payload.education ?? previousAttendance?.education;
    const employmentStatus = payload.employmentStatus ?? previousAttendance?.employmentStatus;

    if (!age || !village || !education || !employmentStatus) {
      throw new HttpError(
        400,
        'No previous attendance was found. Complete your attendance details before confirming.'
      );
    }

    try {
      const attendance = await AttendanceModel.create({
        id: generateAttendanceId(),
        memberId: member.id,
        meetingId: meeting.id,
        meetingTitle: meeting.title,
        meetingDate: meeting.meetingDate,
        fullName: member.fullName,
        age,
        village,
        phone: member.phone,
        phoneNormalized,
        education,
        employmentStatus,
        submittedAt: nowIso(),
      });

      await appendAuditLog(
        member.email,
        'member',
        'MEMBER_ATTENDANCE_CONFIRMED',
        'attendance',
        attendance.id,
        `Member confirmed attendance for ${meeting.title}`
      );

      res.status(201).json({ attendance: attendance.toJSON() });
    } catch (error) {
      if ((error as { code?: number }).code === 11000) {
        throw new HttpError(409, 'Attendance is already confirmed for this meeting');
      }
      throw error;
    }
  })
);

router.patch(
  '/api/member/profile',
  requireAuth('member'),
  asyncHandler(async (req, res) => {
    const member = await MemberModel.findOne({ id: (req as AuthedRequest).auth!.sub });
    if (!member) {
      throw new HttpError(404, 'Member profile not found');
    }

    const payload = parseOrThrow(memberUpdateSchema, req.body);
    const { achievements, phone, onboardingConsentAccepted, ...rest } = payload;

    if (rest.onboardingComplete) {
      const mergedProfile: Partial<MemberProfile> = {
        ...toMemberJson(member),
        ...rest,
      };
      if (onboardingConsentAccepted !== true || !hasCompleteOnboarding(mergedProfile)) {
        throw new HttpError(400, 'Complete all required onboarding fields before accessing the dashboard');
      }
    }

    if (phone) {
      const phoneNormalized = normalizePhone(phone);
      if (phoneNormalized.length < 8) {
        throw new HttpError(400, 'Enter a valid phone number');
      }
      const phoneOwner = await MemberModel.exists({
        phoneNormalized,
        id: { $ne: member.id },
      });
      if (phoneOwner) {
        throw new HttpError(409, 'Another member already uses this phone number');
      }
      const previousPhoneNormalized = normalizePhone(member.phone);
      if (previousPhoneNormalized && previousPhoneNormalized !== phoneNormalized) {
        await AttendanceModel.updateMany(
          { phoneNormalized: previousPhoneNormalized },
          { $set: { memberId: member.id } }
        );
      }
      member.set({ phone, phoneNormalized });
    }

    member.set(rest);
    if (rest.onboardingComplete) {
      member.onboardingConsentAt = nowIso();
    }

    if (achievements) {
      const existingMap = new Map(
        member.achievements.map((item: { id: string; verified: boolean }) => [item.id, item.verified])
      );
      member.achievements = achievements.map((item) => ({
        ...item,
        verified: existingMap.get(item.id) ?? false,
      })) as typeof member.achievements;
    }

    member.updatedAt = nowIso();
    await member.save();

    await appendAuditLog(
      member.email,
      'member',
      'MEMBER_PROFILE_UPDATED',
      'member',
      member.id,
      'Member updated profile and privacy settings'
    );

    res.json({ member: toMemberJson(member) });
  })
);

router.post(
  '/api/member/media/upload',
  requireAuth('member'),
  requireCompletedOnboarding,
  memberUpload.single('file'),
  asyncHandler(async (req, res) => {
    const auth = (req as AuthedRequest).auth!;
    const member = await MemberModel.findOne({ id: auth.sub });
    if (!member) throw new HttpError(404, 'Member profile not found');
    if (!req.file) throw new HttpError(400, 'Choose a file to upload');

    const payload = parseOrThrow(memberMediaUploadSchema, req.body);
    const kind = payload.kind;
    const upload = await uploadMemberFileBuffer(req.file.buffer, req.file.mimetype, kind);

    if (kind === 'avatar') {
      const previousAvatarPublicId = member.avatarPublicId;
      member.avatarUrl = upload.url;
      member.avatarPublicId = upload.publicId;
      member.updatedAt = nowIso();
      await member.save();
      if (previousAvatarPublicId && previousAvatarPublicId !== upload.publicId) {
        await deleteCloudinaryMemberFile(previousAvatarPublicId).catch((error: unknown) => {
          console.error('Could not remove replaced member avatar from Cloudinary:', error);
        });
      }
      await appendAuditLog(
        member.email,
        'member',
        'MEMBER_AVATAR_UPDATED',
        'member',
        member.id,
        'Member uploaded a profile photo'
      );
      res.status(201).json({ member: toMemberJson(member), upload });
      return;
    }

    const document: MemberDocument = {
      id: generateId('doc'),
      title: payload.title || req.file.originalname || 'Uploaded document',
      type: payload.type || 'other',
      url: upload.url,
      publicId: upload.publicId,
      format: upload.format || '',
      bytes: upload.bytes || req.file.size,
      uploadedAt: nowIso(),
    };

    member.documents.push(document as (typeof member.documents)[number]);
    member.updatedAt = nowIso();
    await member.save();
    await appendAuditLog(
      member.email,
      'member',
      'MEMBER_DOCUMENT_UPLOADED',
      'member',
      member.id,
      `Member uploaded document: ${document.title}`
    );

    res.status(201).json({ member: toMemberJson(member), document, upload });
  })
);

router.delete(
  '/api/member/media',
  requireAuth('member'),
  requireCompletedOnboarding,
  asyncHandler(async (req, res) => {
    const auth = (req as AuthedRequest).auth!;
    const member = await MemberModel.findOne({ id: auth.sub });
    if (!member) throw new HttpError(404, 'Member profile not found');

    const publicId = String(req.body.publicId || '').trim();
    if (!publicId) throw new HttpError(400, 'A document identifier is required');

    const isAvatar = member.avatarPublicId === publicId;
    const document = isAvatar
      ? undefined
      : member.documents.find((item: MemberDocument) => item.publicId === publicId);
    if (!isAvatar && !document) throw new HttpError(404, 'Document not found');

    await deleteCloudinaryMemberFile(publicId).catch((error: unknown) => {
      console.error('Could not remove member file from Cloudinary:', error);
      throw new HttpError(502, 'The file could not be removed from storage. Please try again.');
    });

    if (isAvatar) {
      member.avatarUrl = '';
      member.avatarPublicId = '';
    } else {
      member.documents = member.documents.filter(
        (item: MemberDocument) => item.publicId !== publicId
      ) as typeof member.documents;
    }

    member.updatedAt = nowIso();
    await member.save();
    await appendAuditLog(
      member.email,
      'member',
      isAvatar ? 'MEMBER_AVATAR_REMOVED' : 'MEMBER_DOCUMENT_REMOVED',
      'member',
      member.id,
      isAvatar ? 'Member removed their profile photo' : `Member removed document: ${document?.title || ''}`
    );

    res.json({ member: toMemberJson(member) });
  })
);

router.post(
  '/api/member/opportunities/:id/apply',
  requireAuth('member'),
  requireCompletedOnboarding,
  asyncHandler(async (req, res) => {
    const member = await MemberModel.findOne({ id: (req as AuthedRequest).auth!.sub });
    if (!member) {
      throw new HttpError(404, 'Member not found');
    }

    const opportunity = await OpportunityModel.findOne({ id: req.params.id, status: 'open' });
    if (!opportunity) {
      throw new HttpError(404, 'Open opportunity not found');
    }

    if (await OpportunityApplicationModel.exists({ memberId: member.id, opportunityId: opportunity.id })) {
      throw new HttpError(409, 'You have already applied to this opportunity', {
        code: 'ALREADY_APPLIED',
      });
    }

    await OpportunityApplicationModel.create({
      id: generateId('oppapp'),
      memberId: member.id,
      opportunityId: opportunity.id,
      status: 'submitted',
      createdAt: nowIso(),
    });

    if (!member.appliedOpportunityIds.includes(opportunity.id)) {
      member.appliedOpportunityIds.push(opportunity.id);
      member.updatedAt = nowIso();
      await member.save();
    }

    await appendAuditLog(
      member.email,
      'member',
      'OPPORTUNITY_APPLIED',
      'opportunity',
      opportunity.id,
      `Member applied to opportunity: ${opportunity.title.en}`
    );

    res.json({ member: toMemberJson(member) });
  })
);

export default router;
