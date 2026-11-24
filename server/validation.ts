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

export const applicationSchema = z.object({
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

export const memberRegisterSchema = z.object({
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
  status: z.enum(['published', 'draft', 'archived']).default('draft'),
  slug: z.string().trim().optional(),
});

export const pageUpdateSchema = pageCreateSchema.partial();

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
  verifyAchievementId: z.string().optional(),
});

export const inquiryUpdateSchema = z.object({
  status: z.enum(['new', 'reviewed', 'responded']).optional(),
});
