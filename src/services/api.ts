import type {
  AuditLogEntry,
  CmsPage,
  ContactInquiry,
  InvolvementTrack,
  MediaAsset,
  MemberCategory,
  MemberProfile,
  MembershipApplication,
  NewsArticle,
  Opportunity,
  Partner,
  PillarId,
  Program,
  Project,
  PublicBootstrapPayload,
  SiteSettings,
  SupportNeedCode,
} from '../types/foundation';

async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
  token?: string | null
): Promise<T> {
  const headers = new Headers(options.headers);
  if (!headers.has('Content-Type') && options.body) {
    headers.set('Content-Type', 'application/json');
  }
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const res = await fetch(path, { ...options, headers });
  const text = await res.text();
  let json: unknown = {};
  if (text) {
    try {
      json = JSON.parse(text);
    } catch {
      json = { error: text };
    }
  }
  if (!res.ok) {
    const errObj = json as { error?: string };
    throw new Error(errObj.error || `Request failed (${res.status})`);
  }
  return json as T;
}

export const publicApi = {
  getBootstrap: () => apiRequest<PublicBootstrapPayload>('/api/public/bootstrap'),
  submitContact: (payload: {
    fullName: string;
    email: string;
    phone?: string;
    organization?: string;
    inquiryType: 'general' | 'partnership' | 'mentorship' | 'media' | 'support';
    subject: string;
    message: string;
  }) =>
    apiRequest<{ id: string; status: string }>('/api/contact', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  submitMembershipApplication: (payload: {
    fullName: string;
    email: string;
    phone: string;
    district: string;
    ageGroup: string;
    educationLevel: string;
    track: InvolvementTrack;
    memberCategory: MemberCategory;
    schoolUniversity: string;
    fieldOfStudy: string;
    graduationYear: string;
    skills: string;
    achievementsSummary: string;
    careerGoal: string;
    primaryPillar: PillarId;
    supportNeeds: SupportNeedCode[];
    motivation: string;
    intellectualPropertyNote?: string;
    consentAccepted: boolean;
  }) =>
    apiRequest<{ id: string; status: string }>('/api/membership/apply', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
};

export const memberApi = {
  register: (payload: {
    fullName: string;
    email: string;
    password: string;
    phone: string;
    district: string;
    schoolUniversity: string;
    fieldOfStudy: string;
    graduationYear: string;
    careerGoal: string;
    headline: string;
    consentAccepted: boolean;
  }) =>
    apiRequest<{ token: string; member: MemberProfile }>('/api/member/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  login: (payload: { email: string; password: string }) =>
    apiRequest<{ token: string; member: MemberProfile }>('/api/member/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  getMe: (token: string) =>
    apiRequest<{ member: MemberProfile }>('/api/member/me', {}, token),
  updateProfile: (token: string, payload: Partial<MemberProfile>) =>
    apiRequest<{ member: MemberProfile }>(
      '/api/member/profile',
      { method: 'PATCH', body: JSON.stringify(payload) },
      token
    ),
  applyOpportunity: (token: string, opportunityId: string) =>
    apiRequest<{ member: MemberProfile }>(
      `/api/member/opportunities/${opportunityId}/apply`,
      { method: 'POST' },
      token
    ),
};

export interface AdminAuthStatus {
  adminConfigured: boolean;
  hasEnvPasscode: boolean;
  authenticated: boolean;
  user: { sub: string; email: string; name: string; role: string } | null;
}

export interface AdminOverviewPayload {
  pages: CmsPage[];
  programs: Program[];
  projects: Project[];
  news: NewsArticle[];
  opportunities: Opportunity[];
  partners: Partner[];
  media: MediaAsset[];
  members: MemberProfile[];
  applications: MembershipApplication[];
  inquiries: ContactInquiry[];
  auditLogs: AuditLogEntry[];
  settings: SiteSettings;
  admins: Array<{ id: string; name: string; email: string; role: string; createdAt: string }>;
}

export const adminApi = {
  getAuthStatus: (token?: string | null) =>
    apiRequest<AdminAuthStatus>('/api/auth/status', {}, token),
  bootstrapAdmin: (payload: { name: string; email: string; password: string }) =>
    apiRequest<{ token: string; user: { sub: string; email: string; name: string; role: string } }>(
      '/api/auth/bootstrap-admin',
      { method: 'POST', body: JSON.stringify(payload) }
    ),
  login: (payload: { email?: string; password: string }) =>
    apiRequest<{ token: string; user: { sub: string; email: string; name: string; role: string } }>(
      '/api/auth/login',
      { method: 'POST', body: JSON.stringify(payload) }
    ),
  getOverview: (token: string) =>
    apiRequest<AdminOverviewPayload>('/api/admin/overview', {}, token),
  createPage: (token: string, payload: Partial<CmsPage>) =>
    apiRequest<CmsPage>('/api/admin/pages', { method: 'POST', body: JSON.stringify(payload) }, token),
  updatePage: (token: string, id: string, payload: Partial<CmsPage>) =>
    apiRequest<CmsPage>(`/api/admin/pages/${id}`, { method: 'PUT', body: JSON.stringify(payload) }, token),
  deletePage: (token: string, id: string) =>
    apiRequest<{ deleted: boolean }>(`/api/admin/pages/${id}`, { method: 'DELETE' }, token),
  createProgram: (token: string, payload: Partial<Program>) =>
    apiRequest<Program>('/api/admin/programs', { method: 'POST', body: JSON.stringify(payload) }, token),
  updateProgram: (token: string, id: string, payload: Partial<Program>) =>
    apiRequest<Program>(`/api/admin/programs/${id}`, { method: 'PUT', body: JSON.stringify(payload) }, token),
  deleteProgram: (token: string, id: string) =>
    apiRequest<{ deleted: boolean }>(`/api/admin/programs/${id}`, { method: 'DELETE' }, token),
  createProject: (token: string, payload: Partial<Project>) =>
    apiRequest<Project>('/api/admin/projects', { method: 'POST', body: JSON.stringify(payload) }, token),
  updateProject: (token: string, id: string, payload: Partial<Project>) =>
    apiRequest<Project>(`/api/admin/projects/${id}`, { method: 'PUT', body: JSON.stringify(payload) }, token),
  createNews: (token: string, payload: Partial<NewsArticle>) =>
    apiRequest<NewsArticle>('/api/admin/news', { method: 'POST', body: JSON.stringify(payload) }, token),
  updateNews: (token: string, id: string, payload: Partial<NewsArticle>) =>
    apiRequest<NewsArticle>(`/api/admin/news/${id}`, { method: 'PUT', body: JSON.stringify(payload) }, token),
  deleteNews: (token: string, id: string) =>
    apiRequest<{ deleted: boolean }>(`/api/admin/news/${id}`, { method: 'DELETE' }, token),
  createOpportunity: (token: string, payload: Partial<Opportunity>) =>
    apiRequest<Opportunity>('/api/admin/opportunities', { method: 'POST', body: JSON.stringify(payload) }, token),
  updateOpportunity: (token: string, id: string, payload: Partial<Opportunity>) =>
    apiRequest<Opportunity>(`/api/admin/opportunities/${id}`, { method: 'PUT', body: JSON.stringify(payload) }, token),
  reviewApplication: (
    token: string,
    id: string,
    payload: { status: 'pending' | 'approved' | 'needs_info' | 'declined'; reviewNotes?: string }
  ) =>
    apiRequest<MembershipApplication>(
      `/api/admin/applications/${id}`,
      { method: 'PATCH', body: JSON.stringify(payload) },
      token
    ),
  updateMemberAdmin: (
    token: string,
    id: string,
    payload: { status?: 'pending' | 'approved' | 'suspended'; role?: 'member' | 'mentor'; verifyAchievementId?: string }
  ) =>
    apiRequest<MemberProfile>(
      `/api/admin/members/${id}`,
      { method: 'PATCH', body: JSON.stringify(payload) },
      token
    ),
  createPartner: (token: string, payload: Partial<Partner>) =>
    apiRequest<Partner>('/api/admin/partners', { method: 'POST', body: JSON.stringify(payload) }, token),
  createMedia: (token: string, payload: Partial<MediaAsset>) =>
    apiRequest<MediaAsset>('/api/admin/media', { method: 'POST', body: JSON.stringify(payload) }, token),
  updateInquiry: (token: string, id: string, status: 'new' | 'reviewed' | 'responded') =>
    apiRequest<ContactInquiry>(
      `/api/admin/inquiries/${id}`,
      { method: 'PATCH', body: JSON.stringify({ status }) },
      token
    ),
  updateSettings: (token: string, payload: Partial<SiteSettings>) =>
    apiRequest<SiteSettings>('/api/admin/settings', { method: 'PUT', body: JSON.stringify(payload) }, token),
  createAdminUser: (
    token: string,
    payload: { name: string; email: string; role: 'admin' | 'editor' | 'reviewer'; password: string }
  ) =>
    apiRequest<{ id: string; name: string; email: string; role: string }>(
      '/api/admin/users',
      { method: 'POST', body: JSON.stringify(payload) },
      token
    ),
};
