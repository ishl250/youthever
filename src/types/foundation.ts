import type { AdminPermission } from '../lib/adminPermissions';

export type { AdminPermission } from '../lib/adminPermissions';

export type Language = 'en' | 'rw';

export interface AdminRole {
  id: string;
  name: string;
  description: string;
  permissions: AdminPermission[];
  isSystem: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: string;
  status: 'active' | 'suspended';
  createdAt: string;
  lastLoginAt?: string;
}

export interface LocalizedText {
  en: string;
  rw: string;
}

export type PillarId =
  | 'youth-database'
  | 'youth-development'
  | 'leadership'
  | 'investment'
  | 'achievements';

export type ProgramCategory =
  | 'leadership-academy'
  | 'youth-mentorship'
  | 'wellness'
  | 'financial-literacy'
  | 'innovation-entrepreneurship'
  | 'bootcamps'
  | 'community-engagement';

export type ProgramApprovalStatus =
  | 'approved_active'
  | 'approved_upcoming'
  | 'pending_approval'
  | 'archived';

export interface Program {
  id: string;
  slug: string;
  pillarId: PillarId;
  category: ProgramCategory;
  title: LocalizedText;
  summary: LocalizedText;
  description: LocalizedText;
  objectives: { en: string[]; rw: string[] };
  eligibility: LocalizedText;
  schedule: LocalizedText;
  location: string;
  imageUrl: string;
  imageCaption: LocalizedText;
  approvalStatus: ProgramApprovalStatus;
  approvedByBoard: boolean;
  registrationOpen: boolean;
  updatedAt: string;
}

export type ProjectStatus = 'completed' | 'in_progress' | 'planned';

export interface Project {
  id: string;
  slug: string;
  pillarId: PillarId;
  title: LocalizedText;
  summary: LocalizedText;
  outcomes: LocalizedText;
  location: string;
  year: string;
  status: ProjectStatus;
  verified: boolean;
  imageUrl: string;
  imageCaption: LocalizedText;
}

export type ArticleStatus = 'published' | 'draft' | 'archived';
export type NewsCategory =
  | 'announcement'
  | 'program-update'
  | 'community'
  | 'leadership'
  | 'opportunity-alert';

export interface NewsArticle {
  id: string;
  slug: string;
  category: NewsCategory;
  title: LocalizedText;
  excerpt: LocalizedText;
  body: LocalizedText;
  author: string;
  publishedAt: string;
  featured: boolean;
  status: ArticleStatus;
  imageUrl: string;
  imageCaption: LocalizedText;
  updatedAt?: string;
}

export type OpportunityCategory =
  | 'employment'
  | 'internship'
  | 'scholarship'
  | 'mentorship'
  | 'entrepreneurship'
  | 'training';

export type OpportunityStatus = 'open' | 'closed' | 'draft';

export interface Opportunity {
  id: string;
  slug: string;
  category: OpportunityCategory;
  title: LocalizedText;
  organization: string;
  location: string;
  deadline: string;
  summary: LocalizedText;
  description: LocalizedText;
  requirements: { en: string[]; rw: string[] };
  applicationUrl?: string;
  internalApply: boolean;
  status: OpportunityStatus;
  createdAt: string;
}

export interface CmsPage {
  id: string;
  slug: string;
  title: LocalizedText;
  subtitle: LocalizedText;
  body: LocalizedText;
  seoDescription: LocalizedText;
  imageUrl?: string;
  status: ArticleStatus;
  updatedAt: string;
}

export interface Partner {
  id: string;
  name: string;
  sector: LocalizedText;
  description: LocalizedText;
  verifiedStatus: 'verified' | 'collaboration_open';
  websiteUrl?: string;
  logoUrl?: string;
}

export interface MediaAsset {
  id: string;
  title: string;
  url: string;
  publicId?: string;
  altText: LocalizedText;
  caption: LocalizedText;
  category: 'library' | 'leadership' | 'entrepreneurship' | 'technology' | 'community';
  isRepresentative: boolean;
  createdAt: string;
}

export interface TeamUnit {
  id: string;
  key: string;
  role: LocalizedText;
  title: LocalizedText;
  description: LocalizedText;
  focus: LocalizedText;
  targetRoute: string;
  sortOrder: number;
  active: boolean;
  createdAt: string;
  updatedAt?: string;
}

export interface MemberVisibility {
  profilePublic: boolean;
  showEducation: boolean;
  showSkills: boolean;
  showAchievements: boolean;
  showProjects: boolean;
  showCertificates: boolean;
  showRecommendations: boolean;
}

export interface MemberEducation {
  id: string;
  institution: string;
  qualification: string;
  fieldOfStudy: string;
  yearRange: string;
}

export interface MemberAchievement {
  id: string;
  title: string;
  issuer: string;
  year: string;
  verified: boolean;
}

export interface MemberProject {
  id: string;
  title: string;
  role: string;
  summary: string;
  year: string;
}

export interface MemberCertificate {
  id: string;
  name: string;
  organization: string;
  issuedAt: string;
}

export interface MemberRecommendation {
  id: string;
  authorName: string;
  authorRole: string;
  statement: string;
  issuedAt: string;
}

export interface MemberDocument {
  id: string;
  title: string;
  type: 'license' | 'certificate' | 'transcript' | 'identification' | 'other';
  url: string;
  publicId: string;
  format?: string;
  bytes?: number;
  uploadedAt: string;
}

export type MemberCategory =
  | 'active_member'
  | 'honorary_founder'
  | 'founding_member'
  | 'partner_sponsor';

export type SupportNeedCode =
  | 'employment'
  | 'internship'
  | 'capital_investors'
  | 'leadership_academy'
  | 'ip_legal_protection'
  | 'holistic_mentorship';

export interface MemberProfile {
  id: string;
  fullName: string;
  avatarUrl?: string;
  avatarPublicId?: string;
  email: string;
  district: string;
  sector?: string;
  cell?: string;
  phone: string;
  headline: string;
  bio: string;
  schoolUniversity?: string;
  fieldOfStudy?: string;
  graduationYear?: string;
  ageGroup?: string;
  educationLevel?: string;
  careerGoal?: string;
  motivation?: string;
  supportNeeds?: SupportNeedCode[];
  achievementsSummary?: string;
  primaryPillar?: PillarId;
  memberCategory?: MemberCategory;
  intellectualPropertyNote?: string;
  mentorExpertise?: string;
  mentorExperience?: string;
  mentorAvailability?: string;
  mentorOrganization?: string;
  onboardingComplete?: boolean;
  onboardingConsentAt?: string;
  role: 'member' | 'mentor';
  status: 'pending' | 'approved' | 'suspended';
  accountRegistered?: boolean;
  registeredAt?: string;
  education: MemberEducation[];
  skills: string[];
  achievements: MemberAchievement[];
  projects: MemberProject[];
  certificates: MemberCertificate[];
  recommendations: MemberRecommendation[];
  documents: MemberDocument[];
  visibility: MemberVisibility;
  appliedOpportunityIds: string[];
  createdAt: string;
}

export type ApplicationStatus = 'pending' | 'approved' | 'needs_info' | 'declined';
export type InvolvementTrack = 'member' | 'mentor' | 'volunteer' | 'partner';

export interface MembershipApplication {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  district: string;
  ageGroup?: string;
  educationLevel?: string;
  track: InvolvementTrack;
  memberCategory: MemberCategory;
  schoolUniversity?: string;
  fieldOfStudy?: string;
  graduationYear?: string;
  skills?: string;
  achievementsSummary?: string;
  careerGoal?: string;
  primaryPillar?: PillarId;
  supportNeeds: SupportNeedCode[];
  motivation: string;
  intellectualPropertyNote?: string;
  organization?: string;
  representativeRole?: string;
  partnershipInterest?: string;
  mentorExpertise?: string;
  mentorExperience?: string;
  mentorAvailability?: string;
  volunteerInterest?: string;
  volunteerAvailability?: string;
  consentAccepted: boolean;
  status: ApplicationStatus;
  reviewNotes?: string;
  submittedAt: string;
  reviewedAt?: string;
  reviewedBy?: string;
  linkedMemberId?: string;
}

export interface ApplicationChatMessage {
  id: string;
  applicationId: string;
  sender: 'applicant' | 'admin';
  senderName: string;
  body: string;
  createdAt: string;
  readByApplicantAt?: string;
  readByAdminAt?: string;
}

export interface ApplicationChatSummary {
  id: string;
  fullName: string;
  track: InvolvementTrack;
  status: ApplicationStatus;
  submittedAt: string;
}

export interface MemberAttendanceRecord {
  id?: string;
  meetingTitle?: string;
  fullName: string;
  employmentStatus: AttendanceRecord['employmentStatus'];
  phone: string;
  location: string;
  date: string;
  submittedAt?: string;
}

export interface Meeting {
  id: string;
  title: string;
  meetingDate: string;
  location: string;
  description: string;
  status: 'scheduled' | 'completed' | 'cancelled';
  createdAt: string;
}

export interface AttendanceRecord {
  id: string;
  meetingId: string;
  meetingTitle: string;
  meetingDate: string;
  fullName: string;
  age: number;
  village: string;
  phone: string;
  education: string;
  ec?: string;
  heg?: string;
  acc?: string;
  employmentStatus: 'employed' | 'not-employed' | 'self-employed' | 'student';
  submittedAt: string;
}

export interface ContactInquiry {
  id: string;
  fullName: string;
  email: string;
  phone?: string;
  organization?: string;
  inquiryType: 'general' | 'partnership' | 'mentorship' | 'media' | 'support';
  subject: string;
  message: string;
  status: 'new' | 'reviewed' | 'responded';
  createdAt: string;
}

export interface AuditLogEntry {
  id: string;
  actor: string;
  actorRole: 'admin' | 'member' | 'system';
  action: string;
  targetType: string;
  targetId: string;
  summary: string;
  timestamp: string;
}

export interface SiteSettings {
  announcement: {
    active: boolean;
    text: LocalizedText;
    ctaLabel: LocalizedText;
    ctaLink: string;
  };
  adminRegistrationOpen: boolean;
  adminRegistrationLockedByEnv?: boolean;
  membershipRegistrationOpen: boolean;
  contactEmail: string;
  contactPhone: string;
  address: string;
  socialLinks: {
    linkedin?: string;
    x?: string;
    instagram?: string;
    youtube?: string;
    facebook?: string;
  };
  updatedAt: string;
}

export interface PublicBootstrapPayload {
  pages: CmsPage[];
  programs: Program[];
  projects: Project[];
  news: NewsArticle[];
  opportunities: Opportunity[];
  partners: Partner[];
  media: MediaAsset[];
  teamUnits: TeamUnit[];
  settings: SiteSettings;
  publicMembers: Array<{
    id: string;
    fullName: string;
    avatarUrl?: string;
    district: string;
    headline: string;
    role: 'member' | 'mentor';
    primaryPillar?: PillarId;
    schoolUniversity?: string;
    fieldOfStudy?: string;
    graduationYear?: string;
    careerGoal?: string;
    skills?: string[];
    education?: MemberEducation[];
    achievements?: MemberAchievement[];
    projects?: MemberProject[];
    certificates?: MemberCertificate[];
    recommendations?: MemberRecommendation[];
  }>;
  stats: {
    approvedActiveProgramsCount: number;
    approvedUpcomingProgramsCount: number;
    publishedNewsCount: number;
    openOpportunitiesCount: number;
    verifiedProjectsCount: number;
    verifiedPartnersCount: number;
  };
}
