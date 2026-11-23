import { z } from 'zod';
import type { TFunction } from 'i18next';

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
    phone: z.string().trim().min(8, t('forms:errors.phoneMin')),
    district: z.string().trim().min(2, t('forms:errors.districtRequired')),
    schoolUniversity: z.string().trim().min(2, t('forms:errors.schoolRequired')),
    fieldOfStudy: z.string().trim().min(2, t('forms:errors.fieldOfStudyRequired')),
    graduationYear: z.string().trim().regex(/^\d{4}$/, t('forms:errors.graduationYearInvalid')),
    careerGoal: z.string().trim().min(5, t('forms:errors.careerGoalRequired')),
    headline: z.string().trim().min(4, t('forms:errors.headlineMin')),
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
