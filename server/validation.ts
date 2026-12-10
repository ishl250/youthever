import { z } from 'zod';
import { ADMIN_PERMISSION_KEYS } from '../src/lib/adminPermissions';

export const localizedTextSchema = z.object({
  en: z.string(),
  rw: z.string(),
});

export const localizedListSchema = z.object({
  en: z.array(z.string()),
  rw: z.array(z.string()),
});

export const pillarEnum = z.enum([
  'youth-database',
  'youth-development',
  'leadership',
  'investment',
  'achievements',
]);

export const memberCategoryEnum = z.enum([
  'active_member',
  'honorary_founder',
  'founding_member',
  'partner_sponsor',
]);

export const supportNeedEnum = z.enum([
  'employment',
  'internship',
  'capital_investors',
  'leadership_academy',
  'ip_legal_protection',
  'holistic_mentorship',
]);

export const contactSchema = z.object({
  fullName: z.string().trim().min(2),
  email: z.string().trim().email(),
  phone: z.string().trim().optional(),
  organization: z.string().trim().optional(),
  inquiryType: z.enum(['general', 'partnership', 'mentorship', 'media', 'support']),
  subject: z.string().trim().min(4),
  message: z.string().trim().min(15),
});

export const meetingCreateSchema = z.object({
  title: z.string().trim().min(3),
  meetingDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  location: z.string().trim().min(2),
  description: z.string().trim().max(1000).optional(),
  status: z.enum(['scheduled', 'completed', 'cancelled']).optional(),
});

export const meetingUpdateSchema = meetingCreateSchema.partial();

export const attendanceCreateSchema = z.object({
  meetingId: z.string().trim().min(1),
  fullName: z.string().trim().min(2),
  age: z.coerce.number().int().min(5).max(120),
  village: z.string().trim().min(2),
  phone: z.string().trim().min(8),
  education: z.string().trim().min(2),
  ec: z.string().trim().max(200).optional(),
  heg: z.string().trim().max(200).optional(),
  acc: z.string().trim().max(200).optional(),
  employmentStatus: z.enum(['employed', 'not-employed', 'self-employed', 'student']),
});

export const attendanceMemberMatchSchema = z.object({
  meetingId: z.string().trim().min(1),
  fullName: z.string().trim().min(2),
  phone: z.string().trim().min(8),
});

export const memberAttendanceCreateSchema = z.object({
  meetingId: z.string().trim().min(1),
  age: z.coerce.number().int().min(5).max(120).optional(),
  village: z.string().trim().min(2).optional(),
  education: z.string().trim().min(2).optional(),
  employmentStatus: z
    .enum(['employed', 'not-employed', 'self-employed', 'student'])
    .optional(),
});

export const applicationSchema = z.object({
  fullName: z.string().trim().min(2),
  email: z.string().trim().email(),
  phone: z.string().trim().min(8),
  district: z.string().trim().min(2),
  ageGroup: z.string().trim().optional(),
  educationLevel: z.string().trim().optional(),
  track: z.enum(['member', 'mentor', 'volunteer', 'partner']),
  memberCategory: memberCategoryEnum.default('active_member'),
  schoolUniversity: z.string().trim().optional(),
  fieldOfStudy: z.string().trim().optional(),
  graduationYear: z.string().trim().optional(),
  skills: z.string().trim().optional(),
  achievementsSummary: z.string().trim().optional(),
  careerGoal: z.string().trim().optional(),
  primaryPillar: pillarEnum.default('youth-database'),
  supportNeeds: z.array(supportNeedEnum).default([]),
  motivation: z.string().trim().min(20),
  intellectualPropertyNote: z.string().trim().optional(),
  organization: z.string().trim().optional(),
  representativeRole: z.string().trim().optional(),
  partnershipInterest: z.string().trim().optional(),
  mentorExpertise: z.string().trim().optional(),
  mentorExperience: z.string().trim().optional(),
  mentorAvailability: z.string().trim().optional(),
  volunteerInterest: z.string().trim().optional(),
  volunteerAvailability: z.string().trim().optional(),
  consentAccepted: z.literal(true),
}).superRefine((application, ctx) => {
  const requireText = (key: keyof typeof application, value: string | undefined, min: number) => {
    if (!value || value.trim().length < min) {
      ctx.addIssue({
        code: 'custom',
        path: [key],
        message: 'This field is required for the selected application track',
      });
    }
  };

  if (application.track === 'member') {
    requireText('ageGroup', application.ageGroup, 1);
    requireText('educationLevel', application.educationLevel, 1);
    requireText('schoolUniversity', application.schoolUniversity, 2);
    requireText('fieldOfStudy', application.fieldOfStudy, 2);
    if (!application.graduationYear || !/^\d{4}$/.test(application.graduationYear)) {
      ctx.addIssue({ code: 'custom', path: ['graduationYear'], message: 'Enter a four-digit year' });
    }
    requireText('skills', application.skills, 3);
    requireText('achievementsSummary', application.achievementsSummary, 5);
    requireText('careerGoal', application.careerGoal, 5);
    if (application.supportNeeds.length === 0) {
      ctx.addIssue({ code: 'custom', path: ['supportNeeds'], message: 'Select at least one support area' });
    }
  } else if (application.track === 'mentor') {
    requireText('mentorExpertise', application.mentorExpertise, 3);
    requireText('mentorExperience', application.mentorExperience, 1);
    requireText('mentorAvailability', application.mentorAvailability, 3);
  } else if (application.track === 'volunteer') {
    requireText('volunteerInterest', application.volunteerInterest, 3);
    requireText('volunteerAvailability', application.volunteerAvailability, 3);
    requireText('skills', application.skills, 3);
  } else {
    requireText('organization', application.organization, 2);
    requireText('representativeRole', application.representativeRole, 2);
    requireText('partnershipInterest', application.partnershipInterest, 15);
  }
});

export const memberRegisterSchema = z.object({
  fullName: z.string().trim().min(2),
  email: z.string().trim().email(),
  password: z.string().min(8),
  role: z.enum(['member', 'mentor']).default('member'),
  phone: z.string().trim().min(8),
  district: z.string().trim().min(2),
  sector: z.string().trim().min(2),
  cell: z.string().trim().min(2),
  consentAccepted: z.literal(true),
});

const educationSchema = z.object({
  id: z.string(),
  institution: z.string().trim().min(2),
  qualification: z.string().trim().min(2),
  fieldOfStudy: z.string().trim().min(2),
  yearRange: z.string().trim().min(2),
});

const memberProjectSchema = z.object({
  id: z.string(),
  title: z.string().trim().min(2),
  role: z.string().trim().min(2),
  summary: z.string().trim().min(4),
  year: z.string().trim().min(2),
});

const certificateSchema = z.object({
  id: z.string(),
  name: z.string().trim().min(2),
  organization: z.string().trim().min(2),
  issuedAt: z.string().trim().min(2),
});

const achievementSchema = z.object({
  id: z.string(),
  title: z.string().trim().min(2),
  issuer: z.string().trim().min(2),
  year: z.string().trim().min(2),
  verified: z.boolean(),
});

const visibilitySchema = z.object({
  profilePublic: z.boolean(),
  showEducation: z.boolean(),
  showSkills: z.boolean(),
  showAchievements: z.boolean(),
  showProjects: z.boolean(),
  showCertificates: z.boolean(),
  showRecommendations: z.boolean(),
});

export const memberUpdateSchema = z.object({
  fullName: z.string().trim().min(2).optional(),
  ageGroup: z.string().trim().min(1).optional(),
  educationLevel: z.string().trim().min(1).optional(),
  district: z.string().trim().min(2).optional(),
  sector: z.string().trim().min(2).optional(),
  cell: z.string().trim().min(2).optional(),
  phone: z.string().trim().min(8).optional(),
  headline: z.string().trim().min(2).optional(),
  bio: z.string().max(1200).optional(),
  schoolUniversity: z.string().trim().min(2).optional(),
  fieldOfStudy: z.string().trim().min(2).optional(),
  graduationYear: z.string().trim().max(12).optional(),
  careerGoal: z.string().trim().max(500).optional(),
  motivation: z.string().trim().max(2000).optional(),
  supportNeeds: z.array(supportNeedEnum).optional(),
  mentorExpertise: z.string().trim().max(500).optional(),
  mentorExperience: z.string().trim().max(100).optional(),
  mentorAvailability: z.string().trim().max(500).optional(),
  mentorOrganization: z.string().trim().max(200).optional(),
  onboardingComplete: z.boolean().optional(),
  onboardingConsentAccepted: z.literal(true).optional(),
  achievementsSummary: z.string().trim().max(1000).optional(),
  primaryPillar: pillarEnum.optional(),
  memberCategory: memberCategoryEnum.optional(),
  intellectualPropertyNote: z.string().trim().max(1000).optional(),
  skills: z.array(z.string().trim().min(1)).optional(),
  education: z.array(educationSchema).optional(),
  projects: z.array(memberProjectSchema).optional(),
  certificates: z.array(certificateSchema).optional(),
  achievements: z.array(achievementSchema).optional(),
  visibility: visibilitySchema.optional(),
});

export const memberMediaUploadSchema = z.object({
  kind: z.enum(['avatar', 'document']),
  title: z.string().trim().min(1).max(120).optional(),
  type: z.enum(['license', 'certificate', 'transcript', 'identification', 'other']).optional(),
});

export const pageCreateSchema = z.object({
  title: localizedTextSchema,
  subtitle: localizedTextSchema.default({ en: '', rw: '' }),
  body: localizedTextSchema.default({ en: '', rw: '' }),
  seoDescription: localizedTextSchema.default({ en: '', rw: '' }),
  imageUrl: z.string().trim().max(2000).optional(),
  status: z.enum(['published', 'draft', 'archived']).default('draft'),
  slug: z.string().trim().max(120).optional(),
});

export const pageUpdateSchema = pageCreateSchema.partial();

export const teamUnitCreateSchema = z.object({
  key: z.string().trim().min(2).max(64).regex(/^[a-z0-9-]+$/),
  role: localizedTextSchema,
  title: localizedTextSchema,
  description: localizedTextSchema,
  focus: localizedTextSchema,
  targetRoute: z.string().trim().min(1).max(240).default('/contact'),
  sortOrder: z.coerce.number().int().min(0).max(1000).default(0),
  active: z.boolean().default(true),
});

export const teamUnitUpdateSchema = teamUnitCreateSchema.partial();

export const programCreateSchema = z.object({
  title: localizedTextSchema,
  slug: z.string().trim().optional(),
  pillarId: pillarEnum.default('leadership'),
  category: z
    .enum([
      'leadership-academy',
      'youth-mentorship',
      'wellness',
      'financial-literacy',
      'innovation-entrepreneurship',
      'bootcamps',
      'community-engagement',
    ])
    .default('leadership-academy'),
  summary: localizedTextSchema.default({ en: '', rw: '' }),
  description: localizedTextSchema.default({ en: '', rw: '' }),
  objectives: localizedListSchema.default({ en: [], rw: [] }),
  eligibility: localizedTextSchema.default({ en: '', rw: '' }),
  schedule: localizedTextSchema.default({ en: '', rw: '' }),
  location: z.string().trim().default('Inzozi Library, Nyakaliro, Rwanda'),
  imageUrl: z.string().trim().default(''),
  imageCaption: localizedTextSchema.default({ en: '', rw: '' }),
  approvalStatus: z
    .enum(['approved_active', 'approved_upcoming', 'pending_approval', 'archived'])
    .default('pending_approval'),
  approvedByBoard: z.boolean().default(false),
  registrationOpen: z.boolean().default(false),
});

export const programUpdateSchema = programCreateSchema.partial();

export const projectCreateSchema = z.object({
  title: localizedTextSchema,
  slug: z.string().trim().optional(),
  pillarId: pillarEnum.default('youth-development'),
  summary: localizedTextSchema.default({ en: '', rw: '' }),
  outcomes: localizedTextSchema.default({ en: '', rw: '' }),
  location: z.string().trim().default('Nyakaliro, Rwanda'),
  year: z.string().trim().default(''),
  status: z.enum(['completed', 'in_progress', 'planned']).default('in_progress'),
  verified: z.boolean().default(false),
  imageUrl: z.string().trim().default(''),
  imageCaption: localizedTextSchema.default({ en: '', rw: '' }),
});

export const projectUpdateSchema = projectCreateSchema.partial();

export const newsCreateSchema = z.object({
  title: localizedTextSchema,
  slug: z.string().trim().optional(),
  category: z
    .enum(['announcement', 'program-update', 'community', 'leadership', 'opportunity-alert'])
    .default('announcement'),
  excerpt: localizedTextSchema.default({ en: '', rw: '' }),
  body: localizedTextSchema.default({ en: '', rw: '' }),
  author: z.string().trim().optional(),
  publishedAt: z.string().trim().optional(),
  featured: z.boolean().default(false),
  status: z.enum(['published', 'draft', 'archived']).default('draft'),
  imageUrl: z.string().trim().default(''),
  imageCaption: localizedTextSchema.default({ en: '', rw: '' }),
});

export const newsUpdateSchema = newsCreateSchema.partial();

export const opportunityCreateSchema = z.object({
  title: localizedTextSchema,
  slug: z.string().trim().optional(),
  category: z
    .enum(['employment', 'internship', 'scholarship', 'mentorship', 'entrepreneurship', 'training'])
    .default('training'),
  organization: z.string().trim().default('Youth Ever Taskforce Foundation'),
  location: z.string().trim().default('Nyakaliro, Rwanda'),
  deadline: z.string().trim().default(''),
  summary: localizedTextSchema.default({ en: '', rw: '' }),
  description: localizedTextSchema.default({ en: '', rw: '' }),
  requirements: localizedListSchema.default({ en: [], rw: [] }),
  applicationUrl: z.string().trim().optional(),
  imageUrl: z.string().trim().default(''),
  internalApply: z.boolean().default(true),
  status: z.enum(['open', 'closed', 'draft']).default('open'),
});

export const opportunityUpdateSchema = opportunityCreateSchema.partial();

export const partnerCreateSchema = z.object({
  name: z.string().trim().min(2),
  sector: localizedTextSchema.default({ en: 'Institutional Partner', rw: 'Umufatanyabikorwa' }),
  description: localizedTextSchema.default({ en: '', rw: '' }),
  verifiedStatus: z.enum(['verified', 'collaboration_open']).default('collaboration_open'),
  websiteUrl: z.string().trim().optional(),
  logoUrl: z.string().trim().optional(),
});

export const partnerUpdateSchema = partnerCreateSchema.partial();

export const mediaCreateSchema = z.object({
  title: z.string().trim().min(1),
  url: z.string().trim().min(1),
  publicId: z.string().trim().optional(),
  altText: localizedTextSchema.default({ en: '', rw: '' }),
  caption: localizedTextSchema.default({ en: '', rw: '' }),
  category: z
    .enum(['library', 'leadership', 'entrepreneurship', 'technology', 'community'])
    .default('community'),
  isRepresentative: z.boolean().default(false),
});

export const mediaUpdateSchema = mediaCreateSchema.partial();

export const settingsUpdateSchema = z.object({
  announcement: z
    .object({
      active: z.boolean().optional(),
      text: localizedTextSchema.optional(),
      ctaLabel: localizedTextSchema.optional(),
      ctaLink: z.string().trim().optional(),
    })
    .partial()
    .optional(),
  adminRegistrationOpen: z.boolean().optional(),
  membershipRegistrationOpen: z.boolean().optional(),
  contactEmail: z.string().trim().email().optional(),
  contactPhone: z.string().trim().optional(),
  address: z.string().trim().optional(),
  socialLinks: z
    .object({
      linkedin: z.string().trim().optional(),
      x: z.string().trim().optional(),
      instagram: z.string().trim().optional(),
      youtube: z.string().trim().optional(),
      facebook: z.string().trim().optional(),
    })
    .partial()
    .optional(),
});

export const adminLoginSchema = z.object({
  email: z.string().trim().email().optional(),
  password: z.string().min(1),
});

export const memberLoginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1),
});

export const bootstrapAdminSchema = z.object({
  name: z.string().trim().min(2),
  email: z.string().trim().email(),
  password: z.string().min(8),
});

export const adminRegisterSchema = z.object({
  name: z.string().trim().min(2),
  email: z.string().trim().email(),
  password: z.string().min(8),
  passcode: z.string().optional(),
});

export const adminUserCreateSchema = z.object({
  name: z.string().trim().min(2),
  email: z.string().trim().email(),
  role: z.string().trim().min(1).max(48),
  password: z.string().min(8),
});

export const adminUserUpdateSchema = z.object({
  name: z.string().trim().min(2).optional(),
  email: z.string().trim().email().optional(),
  role: z.string().trim().min(1).max(48).optional(),
  status: z.enum(['active', 'suspended']).optional(),
  password: z.string().min(8).optional(),
});

export const adminRoleCreateSchema = z.object({
  name: z.string().trim().min(2).max(80),
  description: z.string().trim().max(500).optional(),
  permissions: z.array(z.enum(ADMIN_PERMISSION_KEYS)).min(1),
});

export const adminRoleUpdateSchema = adminRoleCreateSchema.partial();

export const applicationReviewSchema = z.object({
  status: z.enum(['pending', 'approved', 'needs_info', 'declined']),
  reviewNotes: z.string().optional(),
});

export const memberAdminUpdateSchema = z.object({
  status: z.enum(['pending', 'approved', 'suspended']).optional(),
  role: z.enum(['member', 'mentor']).optional(),
  fullName: z.string().trim().min(2).max(120).optional(),
  email: z.string().trim().email().optional(),
  phone: z.string().trim().min(8).optional(),
  district: z.string().trim().min(2).max(120).optional(),
  headline: z.string().trim().max(160).optional(),
  bio: z.string().trim().max(3000).optional(),
  verifyAchievementId: z.string().optional(),
});

export const memberAdminCreateSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  email: z.string().trim().email(),
  password: z.string().min(8).max(128),
  role: z.enum(['member', 'mentor']).default('member'),
  phone: z.string().trim().min(8),
  district: z.string().trim().min(2).max(120),
  status: z.enum(['pending', 'approved']).default('pending'),
});

export const inquiryUpdateSchema = z.object({
  status: z.enum(['new', 'reviewed', 'responded']).optional(),
});
