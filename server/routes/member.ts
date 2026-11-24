import { Router } from 'express';
import { MemberModel, OpportunityApplicationModel, OpportunityModel } from '../models';
import {
  asyncHandler,
  generateId,
  HttpError,
  normalizeEmail,
  normalizePhone,
  nowIso,
  parseOrThrow,
} from '../http';
import {
  createSession,
  hashPassword,
  requireAuth,
  resolveSession,
  revokeSessionFromRequest,
  verifyPassword,
  type AuthedRequest,
} from '../auth';
import { memberLoginSchema, memberRegisterSchema, memberUpdateSchema } from '../validation';
import { appendAuditLog } from '../store';
import { DEFAULT_MEMBER_VISIBILITY } from '../../src/utils/cmsHelpers';
import type { MemberProfile } from '../../src/types/foundation';

const router = Router();

function toMemberJson(member: InstanceType<typeof MemberModel>): MemberProfile {
  return member.toJSON() as unknown as MemberProfile;
}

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
        headline: payload.headline,
        bio: '',
        schoolUniversity: payload.schoolUniversity,
        fieldOfStudy: payload.fieldOfStudy,
        graduationYear: payload.graduationYear,
        careerGoal: payload.careerGoal,
        achievementsSummary: '',
        primaryPillar: 'youth-database',
        memberCategory: 'active_member',
        intellectualPropertyNote: '',
        role: 'member',
        status: 'pending',
        education: [
          {
            id: generateId('edu'),
            institution: payload.schoolUniversity,
            qualification: 'Academic / Training Cohort',
            fieldOfStudy: payload.fieldOfStudy,
            yearRange: payload.graduationYear,
          },
        ],
        skills: [],
        achievements: [],
        projects: [],
        certificates: [],
        recommendations: [],
        visibility: { ...DEFAULT_MEMBER_VISIBILITY },
        appliedOpportunityIds: [],
        passwordHash,
        createdAt: nowIso(),
      });
    } else {
      member.set({
        fullName: payload.fullName,
        phone: payload.phone,
        phoneNormalized,
        district: payload.district,
        headline: payload.headline,
        schoolUniversity: payload.schoolUniversity,
        fieldOfStudy: payload.fieldOfStudy,
        graduationYear: payload.graduationYear,
        careerGoal: payload.careerGoal,
        passwordHash,
        updatedAt: nowIso(),
      });
    }

    await member.save();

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
  '/api/member/me',
  requireAuth('member'),
  asyncHandler(async (req, res) => {
    const member = await MemberModel.findOne({ id: (req as AuthedRequest).auth!.sub });
    if (!member) {
      throw new HttpError(404, 'Member profile not found');
    }
    res.json({ member: toMemberJson(member) });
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
    const { achievements, phone, ...rest } = payload;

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
      member.set({ phone, phoneNormalized });
    }

    member.set(rest);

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
  '/api/member/opportunities/:id/apply',
  requireAuth('member'),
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
