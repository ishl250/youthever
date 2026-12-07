import mongoose, { Schema } from 'mongoose';

const jsonOptions = {
  versionKey: false,
  id: false,
  toJSON: {
    transform: (_doc: unknown, ret: Record<string, unknown>) => {
      delete ret._id;
      delete ret.__v;
      delete ret.passwordHash;
      delete ret.phoneNormalized;
      delete ret.dedupeKey;
      delete ret.failedLoginAttempts;
      delete ret.lockedUntil;
      delete ret.tokenHash;
      delete ret.csrfHash;
      return ret;
    },
  },
} as mongoose.SchemaOptions;

const localizedSchema = new Schema(
  {
    en: { type: String, default: '' },
    rw: { type: String, default: '' },
  },
  { _id: false }
);

const localizedListSchema = new Schema(
  {
    en: { type: [String], default: [] },
    rw: { type: [String], default: [] },
  },
  { _id: false }
);

const adminSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, index: true, lowercase: true, trim: true },
    role: { type: String, required: true, default: 'admin' },
    status: { type: String, enum: ['active', 'suspended'], default: 'active' },
    passwordHash: { type: String, required: true, select: false },
    failedLoginAttempts: { type: Number, default: 0, select: false },
    lockedUntil: { type: Date, select: false },
    createdAt: { type: String, required: true },
    lastLoginAt: { type: String },
  },
  jsonOptions
);

const adminRoleSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true, trim: true },
    description: { type: String, default: '', trim: true },
    permissions: { type: [String], default: [] },
    isSystem: { type: Boolean, default: false },
    createdAt: { type: String, required: true },
    updatedAt: { type: String },
  },
  jsonOptions
);

const visibilitySchema = new Schema(
  {
    profilePublic: { type: Boolean, default: false },
    showEducation: { type: Boolean, default: false },
    showSkills: { type: Boolean, default: false },
    showAchievements: { type: Boolean, default: false },
    showProjects: { type: Boolean, default: false },
    showCertificates: { type: Boolean, default: false },
    showRecommendations: { type: Boolean, default: false },
  },
  { _id: false }
);

const educationSchema = new Schema(
  {
    id: { type: String, required: true },
    institution: { type: String, required: true, trim: true },
    qualification: { type: String, required: true, trim: true },
    fieldOfStudy: { type: String, required: true, trim: true },
    yearRange: { type: String, required: true, trim: true },
  },
  { _id: false }
);

const achievementSchema = new Schema(
  {
    id: { type: String, required: true },
    title: { type: String, required: true, trim: true },
    issuer: { type: String, required: true, trim: true },
    year: { type: String, required: true, trim: true },
    verified: { type: Boolean, default: false },
  },
  { _id: false }
);

const memberProjectSchema = new Schema(
  {
    id: { type: String, required: true },
    title: { type: String, required: true, trim: true },
    role: { type: String, required: true, trim: true },
    summary: { type: String, required: true, trim: true },
    year: { type: String, required: true, trim: true },
  },
  { _id: false }
);

const certificateSchema = new Schema(
  {
    id: { type: String, required: true },
    name: { type: String, required: true, trim: true },
    organization: { type: String, required: true, trim: true },
    issuedAt: { type: String, required: true, trim: true },
  },
  { _id: false }
);

const recommendationSchema = new Schema(
  {
    id: { type: String, required: true },
    authorName: { type: String, required: true, trim: true },
    authorRole: { type: String, required: true, trim: true },
    statement: { type: String, required: true, trim: true },
    issuedAt: { type: String, required: true, trim: true },
  },
  { _id: false }
);

const memberDocumentSchema = new Schema(
  {
    id: { type: String, required: true },
    title: { type: String, required: true, trim: true },
    type: {
      type: String,
      enum: ['license', 'certificate', 'transcript', 'identification', 'other'],
      default: 'other',
    },
    url: { type: String, required: true },
    publicId: { type: String, required: true },
    format: { type: String, default: '' },
    bytes: { type: Number, default: 0 },
    uploadedAt: { type: String, required: true },
  },
  { _id: false }
);

const memberSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    fullName: { type: String, required: true, trim: true },
    avatarUrl: { type: String, default: '' },
    avatarPublicId: { type: String, default: '' },
    email: { type: String, required: true, unique: true, index: true, lowercase: true, trim: true },
    phone: { type: String, required: true, trim: true },
    phoneNormalized: { type: String, unique: true, sparse: true, index: true, select: false },
    district: { type: String, required: true, trim: true },
    sector: { type: String, default: '', trim: true },
    cell: { type: String, default: '', trim: true },
    headline: { type: String, default: '', trim: true },
    bio: { type: String, default: '' },
    schoolUniversity: { type: String, default: '' },
    fieldOfStudy: { type: String, default: '' },
    graduationYear: { type: String, default: '' },
    ageGroup: { type: String, default: '' },
    educationLevel: { type: String, default: '' },
    careerGoal: { type: String, default: '' },
    motivation: { type: String, default: '' },
    achievementsSummary: { type: String, default: '' },
    supportNeeds: { type: [String], default: [] },
    primaryPillar: {
      type: String,
      enum: ['youth-database', 'youth-development', 'leadership', 'investment', 'achievements'],
      default: 'youth-database',
    },
    memberCategory: {
      type: String,
      enum: ['active_member', 'honorary_founder', 'founding_member', 'partner_sponsor'],
      default: 'active_member',
    },
    intellectualPropertyNote: { type: String, default: '' },
    mentorExpertise: { type: String, default: '' },
    mentorExperience: { type: String, default: '' },
    mentorAvailability: { type: String, default: '' },
    mentorOrganization: { type: String, default: '' },
    role: { type: String, enum: ['member', 'mentor'], default: 'member' },
    status: { type: String, enum: ['pending', 'approved', 'suspended'], default: 'pending' },
    onboardingComplete: { type: Boolean, default: false },
    onboardingConsentAt: { type: String, default: '' },
    education: { type: [educationSchema], default: [] },
    skills: { type: [String], default: [] },
    achievements: { type: [achievementSchema], default: [] },
    projects: { type: [memberProjectSchema], default: [] },
    certificates: { type: [certificateSchema], default: [] },
    recommendations: { type: [recommendationSchema], default: [] },
    documents: { type: [memberDocumentSchema], default: [] },
    visibility: { type: visibilitySchema, default: () => ({}) },
    appliedOpportunityIds: { type: [String], default: [] },
    passwordHash: { type: String, default: null, select: false },
    failedLoginAttempts: { type: Number, default: 0, select: false },
    lockedUntil: { type: Date, select: false },
    createdAt: { type: String, required: true },
    updatedAt: { type: String },
    lastLoginAt: { type: String },
    registeredAt: { type: String },
  },
  jsonOptions
);

const pageSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    slug: { type: String, required: true, unique: true, index: true },
    title: { type: localizedSchema, required: true },
    subtitle: { type: localizedSchema, required: true },
    body: { type: localizedSchema, required: true },
    seoDescription: { type: localizedSchema, required: true },
    imageUrl: { type: String, default: '' },
    status: { type: String, enum: ['published', 'draft', 'archived'], default: 'draft' },
    updatedAt: { type: String, required: true },
  },
  jsonOptions
);

const programSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    slug: { type: String, required: true, unique: true, index: true },
    pillarId: {
      type: String,
      enum: ['youth-database', 'youth-development', 'leadership', 'investment', 'achievements'],
      required: true,
    },
    category: {
      type: String,
      enum: [
        'leadership-academy',
        'youth-mentorship',
        'wellness',
        'financial-literacy',
        'innovation-entrepreneurship',
        'bootcamps',
        'community-engagement',
      ],
      required: true,
    },
    title: { type: localizedSchema, required: true },
    summary: { type: localizedSchema, required: true },
    description: { type: localizedSchema, required: true },
    objectives: { type: localizedListSchema, default: () => ({}) },
    eligibility: { type: localizedSchema, required: true },
    schedule: { type: localizedSchema, required: true },
    location: { type: String, default: 'Inzozi Library, Nyakaliro, Rwanda' },
    imageUrl: { type: String, default: '' },
    imageCaption: { type: localizedSchema, required: true },
    approvalStatus: {
      type: String,
      enum: ['approved_active', 'approved_upcoming', 'pending_approval', 'archived'],
      default: 'pending_approval',
    },
    approvedByBoard: { type: Boolean, default: false },
    registrationOpen: { type: Boolean, default: false },
    updatedAt: { type: String, required: true },
  },
  jsonOptions
);

const projectSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    slug: { type: String, required: true, unique: true, index: true },
    pillarId: {
      type: String,
      enum: ['youth-database', 'youth-development', 'leadership', 'investment', 'achievements'],
      required: true,
    },
    title: { type: localizedSchema, required: true },
    summary: { type: localizedSchema, required: true },
    outcomes: { type: localizedSchema, required: true },
    location: { type: String, default: 'Nyakaliro, Rwanda' },
    year: { type: String, default: '' },
    status: { type: String, enum: ['completed', 'in_progress', 'planned'], default: 'in_progress' },
    verified: { type: Boolean, default: false },
    imageUrl: { type: String, default: '' },
    imageCaption: { type: localizedSchema, required: true },
    createdAt: { type: String, required: true },
    updatedAt: { type: String },
  },
  jsonOptions
);

const newsSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    slug: { type: String, required: true, unique: true, index: true },
    category: {
      type: String,
      enum: ['announcement', 'program-update', 'community', 'leadership', 'opportunity-alert'],
      default: 'announcement',
    },
    title: { type: localizedSchema, required: true },
    excerpt: { type: localizedSchema, required: true },
    body: { type: localizedSchema, required: true },
    author: { type: String, required: true },
    publishedAt: { type: String, required: true },
    featured: { type: Boolean, default: false },
    status: { type: String, enum: ['published', 'draft', 'archived'], default: 'draft' },
    imageUrl: { type: String, default: '' },
    imageCaption: { type: localizedSchema, required: true },
    createdAt: { type: String, required: true },
    updatedAt: { type: String },
  },
  jsonOptions
);

const opportunitySchema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    slug: { type: String, required: true, unique: true, index: true },
    category: {
      type: String,
      enum: ['employment', 'internship', 'scholarship', 'mentorship', 'entrepreneurship', 'training'],
      default: 'training',
    },
    title: { type: localizedSchema, required: true },
    organization: { type: String, required: true },
    location: { type: String, required: true },
    deadline: { type: String, required: true },
    summary: { type: localizedSchema, required: true },
    description: { type: localizedSchema, required: true },
    requirements: { type: localizedListSchema, default: () => ({}) },
    applicationUrl: { type: String },
    internalApply: { type: Boolean, default: true },
    status: { type: String, enum: ['open', 'closed', 'draft'], default: 'open' },
    createdAt: { type: String, required: true },
    updatedAt: { type: String },
  },
  jsonOptions
);

const partnerSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true, unique: true, index: true, trim: true },
    sector: { type: localizedSchema, required: true },
    description: { type: localizedSchema, required: true },
    verifiedStatus: {
      type: String,
      enum: ['verified', 'collaboration_open'],
      default: 'collaboration_open',
    },
    websiteUrl: { type: String },
    logoUrl: { type: String },
    createdAt: { type: String, required: true },
    updatedAt: { type: String },
  },
  jsonOptions
);

const mediaSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    title: { type: String, required: true, trim: true },
    url: { type: String, required: true },
    publicId: { type: String, unique: true, sparse: true, index: true },
    altText: { type: localizedSchema, required: true },
    caption: { type: localizedSchema, required: true },
    category: {
      type: String,
      enum: ['library', 'leadership', 'entrepreneurship', 'technology', 'community'],
      default: 'community',
    },
    isRepresentative: { type: Boolean, default: false },
    createdAt: { type: String, required: true },
    uploadedBy: { type: String },
  },
  jsonOptions
);

const teamUnitSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    key: { type: String, required: true, unique: true, trim: true, lowercase: true },
    role: { type: localizedSchema, required: true },
    title: { type: localizedSchema, required: true },
    description: { type: localizedSchema, required: true },
    focus: { type: localizedSchema, required: true },
    targetRoute: { type: String, default: '/contact' },
    sortOrder: { type: Number, default: 0 },
    active: { type: Boolean, default: true, index: true },
    createdAt: { type: String, required: true },
    updatedAt: { type: String },
  },
  jsonOptions
);

const applicationSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    fullName: { type: String, required: true, trim: true },
    email: { type: String, required: true, index: true, lowercase: true, trim: true },
    phone: { type: String, required: true },
    phoneNormalized: { type: String, index: true, select: false },
    district: { type: String, required: true },
    ageGroup: { type: String, default: '' },
    educationLevel: { type: String, default: '' },
    track: { type: String, enum: ['member', 'mentor', 'volunteer', 'partner'], required: true },
    memberCategory: {
      type: String,
      enum: ['active_member', 'honorary_founder', 'founding_member', 'partner_sponsor'],
      default: 'active_member',
    },
    schoolUniversity: { type: String, default: '' },
    fieldOfStudy: { type: String, default: '' },
    graduationYear: { type: String, default: '' },
    skills: { type: String, default: '' },
    achievementsSummary: { type: String, default: '' },
    careerGoal: { type: String, default: '' },
    primaryPillar: {
      type: String,
      enum: ['youth-database', 'youth-development', 'leadership', 'investment', 'achievements'],
      default: 'youth-database',
    },
    supportNeeds: { type: [String], default: [] },
    motivation: { type: String, required: true },
    intellectualPropertyNote: { type: String },
    organization: { type: String, default: '' },
    representativeRole: { type: String, default: '' },
    partnershipInterest: { type: String, default: '' },
    mentorExpertise: { type: String, default: '' },
    mentorExperience: { type: String, default: '' },
    mentorAvailability: { type: String, default: '' },
    volunteerInterest: { type: String, default: '' },
    volunteerAvailability: { type: String, default: '' },
    consentAccepted: { type: Boolean, required: true },
    status: {
      type: String,
      enum: ['pending', 'approved', 'needs_info', 'declined'],
      default: 'pending',
      index: true,
    },
    reviewNotes: { type: String },
    submittedAt: { type: String, required: true },
    reviewedAt: { type: String },
    reviewedBy: { type: String },
    linkedMemberId: { type: String, index: true },
    dedupeKey: { type: String, unique: true, sparse: true, index: true, select: false },
  },
  jsonOptions
);

const applicationMessageSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    applicationId: { type: String, required: true, index: true },
    sender: { type: String, enum: ['applicant', 'admin'], required: true },
    senderName: { type: String, required: true, trim: true },
    body: { type: String, required: true, trim: true, maxlength: 2000 },
    createdAt: { type: String, required: true, index: true },
    readByApplicantAt: { type: String },
    readByAdminAt: { type: String },
  },
  jsonOptions
);

applicationMessageSchema.index({ applicationId: 1, createdAt: 1 });

const inquirySchema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    fullName: { type: String, required: true },
    email: { type: String, required: true, index: true, lowercase: true },
    phone: { type: String },
    organization: { type: String },
    inquiryType: {
      type: String,
      enum: ['general', 'partnership', 'mentorship', 'media', 'support'],
      required: true,
    },
    subject: { type: String, required: true },
    message: { type: String, required: true },
    status: { type: String, enum: ['new', 'reviewed', 'responded'], default: 'new', index: true },
    createdAt: { type: String, required: true },
    respondedAt: { type: String },
    dedupeKey: { type: String, unique: true, sparse: true, index: true, select: false },
  },
  jsonOptions
);

const auditLogSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    actor: { type: String, required: true },
    actorRole: { type: String, enum: ['admin', 'member', 'system'], required: true },
    action: { type: String, required: true, index: true },
    targetType: { type: String, required: true },
    targetId: { type: String, required: true },
    summary: { type: String, required: true },
    timestamp: { type: String, required: true, index: true },
  },
  jsonOptions
);

const settingSchema = new Schema(
  {
    key: { type: String, required: true, unique: true, default: 'global', index: true },
    announcement: {
      active: { type: Boolean, default: false },
      text: { type: localizedSchema, default: () => ({}) },
      ctaLabel: { type: localizedSchema, default: () => ({}) },
      ctaLink: { type: String, default: '/get-involved' },
    },
    adminRegistrationOpen: { type: Boolean, default: true },
    membershipRegistrationOpen: { type: Boolean, default: true },
    contactEmail: { type: String, default: 'contact@youthevertaskforce.org' },
    contactPhone: { type: String, default: '0787377750' },
    address: { type: String, default: 'Inzozi Library, Nyakaliro, Rwamagana District, Rwanda' },
    socialLinks: {
      linkedin: { type: String },
      x: { type: String },
      instagram: { type: String },
      youtube: { type: String },
      facebook: { type: String },
    },
    updatedAt: { type: String, required: true },
  },
  jsonOptions
);

const sessionSchema = new Schema(
  {
    jti: { type: String, required: true, unique: true, index: true },
    userId: { type: String, required: true, index: true },
    realm: { type: String, enum: ['admin', 'member'], required: true, index: true },
    email: { type: String, required: true },
    name: { type: String, required: true },
    role: { type: String, required: true },
    tokenHash: { type: String, required: true },
    csrfHash: { type: String, required: true },
    ip: { type: String, default: '' },
    userAgent: { type: String, default: '' },
    expiresAt: { type: Date, required: true },
    revokedAt: { type: Date },
    lastSeenAt: { type: Date, required: true },
  },
  { versionKey: false, id: false }
);

sessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

const opportunityApplicationSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    memberId: { type: String, required: true, index: true },
    opportunityId: { type: String, required: true, index: true },
    status: { type: String, enum: ['submitted'], default: 'submitted' },
    createdAt: { type: String, required: true },
  },
  jsonOptions
);

opportunityApplicationSchema.index({ memberId: 1, opportunityId: 1 }, { unique: true });

const meetingSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    title: { type: String, required: true, trim: true },
    meetingDate: { type: String, required: true, index: true },
    location: { type: String, required: true, trim: true },
    description: { type: String, default: '', trim: true },
    status: { type: String, enum: ['scheduled', 'completed', 'cancelled'], default: 'scheduled', index: true },
    createdAt: { type: String, required: true },
  },
  jsonOptions
);

const attendanceSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    memberId: { type: String, index: true },
    meetingId: { type: String, required: true, index: true },
    meetingTitle: { type: String, required: true, trim: true },
    meetingDate: { type: String, required: true, index: true },
    fullName: { type: String, required: true, trim: true },
    age: { type: Number, required: true, min: 5, max: 120 },
    village: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    phoneNormalized: { type: String, index: true, select: false },
    education: { type: String, required: true, trim: true },
    ec: { type: String, default: '', trim: true },
    heg: { type: String, default: '', trim: true },
    acc: { type: String, default: '', trim: true },
    employmentStatus: { type: String, enum: ['employed', 'not-employed', 'self-employed', 'student'], required: true },
    submittedAt: { type: String, required: true, index: true },
  },
  jsonOptions
);

attendanceSchema.index({ meetingId: 1, phoneNormalized: 1 }, { unique: true, sparse: true });

export const AdminModel = mongoose.models.Admin || mongoose.model('Admin', adminSchema);
export const AdminRoleModel =
  mongoose.models.AdminRole || mongoose.model('AdminRole', adminRoleSchema);
export const MemberModel = mongoose.models.Member || mongoose.model('Member', memberSchema);
export const PageModel = mongoose.models.Page || mongoose.model('Page', pageSchema);
export const ProgramModel = mongoose.models.Program || mongoose.model('Program', programSchema);
export const ProjectModel = mongoose.models.Project || mongoose.model('Project', projectSchema);
export const NewsModel = mongoose.models.News || mongoose.model('News', newsSchema);
export const OpportunityModel =
  mongoose.models.Opportunity || mongoose.model('Opportunity', opportunitySchema);
export const PartnerModel = mongoose.models.Partner || mongoose.model('Partner', partnerSchema);
export const MediaModel = mongoose.models.Media || mongoose.model('Media', mediaSchema);
export const TeamUnitModel = mongoose.models.TeamUnit || mongoose.model('TeamUnit', teamUnitSchema);
export const ApplicationModel =
  mongoose.models.Application || mongoose.model('Application', applicationSchema);
export const ApplicationMessageModel =
  mongoose.models.ApplicationMessage ||
  mongoose.model('ApplicationMessage', applicationMessageSchema);
export const InquiryModel = mongoose.models.Inquiry || mongoose.model('Inquiry', inquirySchema);
export const AuditLogModel =
  mongoose.models.AuditLog || mongoose.model('AuditLog', auditLogSchema);
export const SettingModel = mongoose.models.Setting || mongoose.model('Setting', settingSchema);
export const SessionModel = mongoose.models.Session || mongoose.model('Session', sessionSchema);
export const OpportunityApplicationModel =
  mongoose.models.OpportunityApplication ||
  mongoose.model('OpportunityApplication', opportunityApplicationSchema);
export const MeetingModel =
  mongoose.models.Meeting || mongoose.model('Meeting', meetingSchema);
export const AttendanceModel =
  mongoose.models.Attendance || mongoose.model('Attendance', attendanceSchema);

export const allModels = [
  AdminModel,
  AdminRoleModel,
  MemberModel,
  PageModel,
  ProgramModel,
  ProjectModel,
  NewsModel,
  OpportunityModel,
  PartnerModel,
  MediaModel,
  ApplicationModel,
  ApplicationMessageModel,
  InquiryModel,
  AuditLogModel,
  SettingModel,
  SessionModel,
  OpportunityApplicationModel,
  MeetingModel,
  AttendanceModel,
];
