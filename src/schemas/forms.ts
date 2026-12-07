import { z } from 'zod';
import type { TFunction } from 'i18next';
import type { InvolvementTrack } from '@/src/types/foundation';

export const PILLAR_ENUM = z.enum([
  'youth-database',
  'youth-development',
  'leadership',
  'investment',
  'achievements',
]);

export const MEMBER_CATEGORY_ENUM = z.enum([
  'active_member',
  'honorary_founder',
  'founding_member',
  'partner_sponsor',
]);

export const SUPPORT_NEED_ENUM = z.enum([
  'employment',
  'internship',
  'capital_investors',
  'leadership_academy',
  'ip_legal_protection',
  'holistic_mentorship',
]);

export function createMembershipSchema(t: TFunction) {
  return z.object({
    fullName: z.string().trim().min(2, t('forms:errors.fullNameMin')),
    email: z.string().trim().email(t('forms:errors.emailInvalid')),
    phone: z.string().trim().min(8, t('forms:errors.phoneMin')),
    district: z.string().trim().min(2, t('forms:errors.districtRequired')),
    ageGroup: z.string().min(1, t('forms:errors.ageGroupRequired')),
    track: z.enum(['member', 'mentor', 'volunteer', 'partner']),
    memberCategory: MEMBER_CATEGORY_ENUM,
    educationLevel: z.string().min(1, t('forms:errors.educationRequired')),
    schoolUniversity: z.string().trim().min(2, t('forms:errors.schoolRequired')),
    fieldOfStudy: z.string().trim().min(2, t('forms:errors.fieldOfStudyRequired')),
    graduationYear: z.string().trim().regex(/^\d{4}$/, t('forms:errors.graduationYearInvalid')),
    skills: z.string().trim().min(3, t('forms:errors.skillsMin')),
    achievementsSummary: z.string().trim().min(5, t('forms:errors.achievementsRequired')),
    careerGoal: z.string().trim().min(5, t('forms:errors.careerGoalRequired')),
    primaryPillar: PILLAR_ENUM,
    supportNeeds: z.array(SUPPORT_NEED_ENUM).min(1, t('forms:errors.supportNeedsRequired')),
    motivation: z.string().trim().min(20, t('forms:errors.motivationMin')),
    intellectualPropertyNote: z.string().trim().optional(),
    consentAccepted: z.boolean().refine((v) => v === true, {
      message: t('forms:errors.consentRequired'),
    }),
  });
}

export function createDirectInvolvementSchema(
  t: TFunction,
  track: Exclude<InvolvementTrack, 'member'>
) {
  return z
    .object({
      fullName: z.string().trim().min(2, t('forms:errors.fullNameMin')),
      email: z.string().trim().email(t('forms:errors.emailInvalid')),
      phone: z.string().trim().min(8, t('forms:errors.phoneMin')),
      district: z.string().trim().min(2, t('forms:errors.districtRequired')),
      track: z.literal(track),
      organization: z.string().trim().optional(),
      representativeRole: z.string().trim().optional(),
      partnershipInterest: z.string().trim().optional(),
      mentorExpertise: z.string().trim().optional(),
      mentorExperience: z.string().trim().optional(),
      mentorAvailability: z.string().trim().optional(),
      volunteerInterest: z.string().trim().optional(),
      volunteerAvailability: z.string().trim().optional(),
      skills: z.string().trim().optional(),
      motivation: z.string().trim().min(20, t('forms:errors.motivationMin')),
      consentAccepted: z.boolean().refine((value) => value, {
        message: t('forms:errors.consentRequired'),
      }),
    })
    .superRefine((values, ctx) => {
      const requiredFields: Array<[keyof typeof values, string | undefined]> =
        track === 'mentor'
          ? [
              ['mentorExpertise', values.mentorExpertise],
              ['mentorExperience', values.mentorExperience],
              ['mentorAvailability', values.mentorAvailability],
            ]
          : track === 'volunteer'
            ? [
                ['volunteerInterest', values.volunteerInterest],
                ['volunteerAvailability', values.volunteerAvailability],
                ['skills', values.skills],
              ]
            : [
                ['organization', values.organization],
                ['representativeRole', values.representativeRole],
                ['partnershipInterest', values.partnershipInterest],
              ];

      for (const [field, value] of requiredFields) {
        const minimumLength = field === 'partnershipInterest' ? 15 : field === 'mentorExperience' ? 1 : 3;
        if (!value || value.trim().length < minimumLength) {
          ctx.addIssue({
            code: 'custom',
            path: [field],
            message: t('forms:errors.trackDetailsRequired'),
          });
        }
      }
    });
}

export function createMemberOnboardingSchema(t: TFunction, role: 'member' | 'mentor') {
  return z
    .object({
      fullName: z.string().trim().min(2, t('forms:errors.fullNameMin')),
      phone: z.string().trim().min(8, t('forms:errors.phoneMin')),
      district: z.string().trim().min(2, t('forms:errors.districtRequired')),
      sector: z.string().trim().min(2, t('forms:errors.sectorRequired')),
      cell: z.string().trim().min(2, t('forms:errors.cellRequired')),
      headline: z.string().trim().min(4, t('forms:errors.headlineMin')),
      bio: z.string().trim().min(20, t('forms:errors.bioMin')),
      motivation: z.string().trim().min(20, t('forms:errors.motivationMin')),
      ageGroup: z.string().optional(),
      educationLevel: z.string().optional(),
      schoolUniversity: z.string().optional(),
      fieldOfStudy: z.string().optional(),
      graduationYear: z.string().optional(),
      careerGoal: z.string().optional(),
      skills: z.string().optional(),
      achievementsSummary: z.string().optional(),
      primaryPillar: PILLAR_ENUM.optional(),
      supportNeeds: z.array(SUPPORT_NEED_ENUM).optional(),
      mentorExpertise: z.string().optional(),
      mentorExperience: z.string().optional(),
      mentorAvailability: z.string().optional(),
      mentorOrganization: z.string().optional(),
      consentAccepted: z.boolean().refine((value) => value, {
        message: t('forms:errors.consentRequired'),
      }),
    })
    .superRefine((values, ctx) => {
      const requireValue = (
        field: keyof typeof values,
        minimumLength: number,
        message: string
      ) => {
        const value = values[field];
        if (typeof value !== 'string' || value.trim().length < minimumLength) {
          ctx.addIssue({ code: 'custom', path: [field], message });
        }
      };

      if (role === 'mentor') {
        requireValue('mentorOrganization', 2, t('forms:errors.mentorOrganizationRequired'));
        requireValue('mentorExpertise', 3, t('forms:errors.trackDetailsRequired'));
        requireValue('mentorExperience', 1, t('forms:errors.trackDetailsRequired'));
        requireValue('mentorAvailability', 3, t('forms:errors.trackDetailsRequired'));
        return;
      }

      requireValue('ageGroup', 1, t('forms:errors.ageGroupRequired'));
      requireValue('educationLevel', 1, t('forms:errors.educationRequired'));
      requireValue('schoolUniversity', 2, t('forms:errors.schoolRequired'));
      requireValue('fieldOfStudy', 2, t('forms:errors.fieldOfStudyRequired'));
      requireValue('careerGoal', 5, t('forms:errors.careerGoalRequired'));
      requireValue('skills', 3, t('forms:errors.skillsMin'));
      requireValue('achievementsSummary', 5, t('forms:errors.achievementsRequired'));
      if (!/^\d{4}$/.test(values.graduationYear ?? '')) {
        ctx.addIssue({
          code: 'custom',
          path: ['graduationYear'],
          message: t('forms:errors.graduationYearInvalid'),
        });
      }
      if (!values.primaryPillar) {
        ctx.addIssue({
          code: 'custom',
          path: ['primaryPillar'],
          message: t('forms:errors.trackDetailsRequired'),
        });
      }
      if (!values.supportNeeds?.length) {
        ctx.addIssue({
          code: 'custom',
          path: ['supportNeeds'],
          message: t('forms:errors.supportNeedsRequired'),
        });
      }
    });
}

export function createContactSchema(t: TFunction) {
  return z.object({
    fullName: z.string().trim().min(2, t('forms:errors.fullNameMin')),
    email: z.string().trim().email(t('forms:errors.emailInvalid')),
    phone: z.string().trim().optional(),
    organization: z.string().trim().optional(),
    inquiryType: z.enum(['general', 'partnership', 'mentorship', 'media', 'support']),
    subject: z.string().trim().min(4, t('forms:errors.subjectMin')),
    message: z.string().trim().min(15, t('forms:errors.messageMin')),
  });
}

export function createMemberRegisterSchema(t: TFunction) {
  return z.object({
    fullName: z.string().trim().min(2, t('forms:errors.fullNameMin')),
    email: z.string().trim().email(t('forms:errors.emailInvalid')),
    password: z.string().min(8, t('forms:errors.passwordMin')),
    role: z.enum(['member', 'mentor']),
    phone: z.string().trim().min(8, t('forms:errors.phoneMin')),
    district: z.string().trim().min(2, t('forms:errors.districtRequired')),
    sector: z.string().trim().min(2, t('forms:errors.sectorRequired')),
    cell: z.string().trim().min(2, t('forms:errors.cellRequired')),
    consentAccepted: z.boolean().refine((v) => v === true, {
      message: t('forms:errors.consentRequired'),
    }),
  });
}

export function createLoginSchema(t: TFunction) {
  return z.object({
    email: z.string().trim().email(t('forms:errors.emailInvalid')),
    password: z.string().min(1, t('forms:errors.loginPasswordRequired')),
  });
}
