import type {
  AdminPermission,
  AdminRole,
  AdminUser,
  AuditLogEntry,
  CmsPage,
  ContactInquiry,
  MediaAsset,
  MembershipApplication,
  MemberDocument,
  MemberAttendanceRecord,
  MemberProfile,
  NewsArticle,
  Opportunity,
  Partner,
  Program,
  Project,
  PublicBootstrapPayload,
  SiteSettings,
  TeamUnit,
  Meeting,
  AttendanceRecord,
} from '../types/foundation';
import {
  ADMIN_CSRF_COOKIE,
  COOKIE_SESSION_SENTINEL,
  MEMBER_CSRF_COOKIE,
  readCsrfToken,
  rememberCsrfToken,
} from '../lib/sessionCookies';

export class ApiError extends Error {
  status: number;
  code?: string;

  constructor(message: string, status: number, code?: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

const DEFAULT_API_BASE_URL = 'https://youthever.onrender.com';
const API_BASE_URL = (import.meta.env?.VITE_API_URL || DEFAULT_API_BASE_URL)
  .trim()
  .replace(/\/$/, '');
const TRANSIENT_STATUSES = new Set([502, 503, 504]);
const RETRY_DELAYS_MS = [2000, 5000, 10000, 15000, 20000, 30000];

function apiUrl(path: string): string {
  if (!API_BASE_URL || /^https?:\/\//i.test(path)) return path;
  return `${API_BASE_URL}${path}`;
}

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function csrfCookieForPath(path: string): string | null {
  if (path.startsWith('/api/admin') || path.startsWith('/api/auth')) {
    return ADMIN_CSRF_COOKIE;
  }
  if (path.startsWith('/api/member')) {
    return MEMBER_CSRF_COOKIE;
  }
  return null;
}

async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
  token?: string | null
): Promise<T> {
  const headers = new Headers(options.headers);
  const method = (options.method || 'GET').toUpperCase();

  if (!headers.has('Content-Type') && options.body && !(options.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }
  if (token && token !== COOKIE_SESSION_SENTINEL) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  if (!['GET', 'HEAD', 'OPTIONS'].includes(method)) {
    const csrfCookie = csrfCookieForPath(path);
    const csrfToken = csrfCookie ? readCsrfToken(csrfCookie) : null;
    if (csrfToken) {
      headers.set('x-csrf-token', csrfToken);
    }
  }

  const retryableNetworkError = ['GET', 'HEAD', 'OPTIONS'].includes(method);
  const isOffline = typeof navigator !== 'undefined' && navigator.onLine === false;
  const maxAttempts = RETRY_DELAYS_MS.length + 1;

  for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
    let res: Response;
    try {
      res = await fetch(apiUrl(path), {
        ...options,
        headers,
        credentials: 'include',
      });
    } catch {
      if (retryableNetworkError && !isOffline && attempt < RETRY_DELAYS_MS.length) {
        await wait(RETRY_DELAYS_MS[attempt]);
        continue;
      }
      throw new ApiError(
        'Unable to reach the API server. Check your internet connection and try again shortly.',
        0,
        'NETWORK_ERROR'
      );
    }

    const text = await res.text();
    let json: unknown;
    let structuredError = false;
    if (text) {
      try {
        json = JSON.parse(text);
        structuredError =
          Boolean(json) &&
          typeof json === 'object' &&
          'error' in (json as Record<string, unknown>);
      } catch {
        if (res.ok) {
          throw new ApiError(
            'The API returned an invalid response. Check that the frontend is connected to the API server.',
            res.status,
            'INVALID_API_RESPONSE'
          );
        }
      }
    }

    if (
      res.ok &&
      json &&
      typeof json === 'object' &&
      typeof (json as Record<string, unknown>).csrfToken === 'string'
    ) {
      const csrfCookie = csrfCookieForPath(path);
      if (csrfCookie) {
        rememberCsrfToken(csrfCookie, (json as Record<string, string>).csrfToken);
      }
    }

    if (!res.ok) {
      if (
        TRANSIENT_STATUSES.has(res.status) &&
        !structuredError &&
        attempt < RETRY_DELAYS_MS.length
      ) {
        await wait(RETRY_DELAYS_MS[attempt]);
        continue;
      }
      const errObj = (json ?? {}) as { error?: string; code?: string };
      throw new ApiError(
        errObj.error ||
          (res.status === 503
            ? 'The API server is still starting up. Wait about a minute and retry.'
            : `Request failed (${res.status})`),
        res.status,
        errObj.code
      );
    }
    if (json === undefined) {
      throw new ApiError('The API returned an empty response.', res.status, 'EMPTY_API_RESPONSE');
    }
    return json as T;
  }

  throw new ApiError(
    'The API server is taking longer than expected to start. Wait about a minute and retry.',
    503,
    'API_STARTING'
  );
}

export const publicApi = {
  getBootstrap: () => apiRequest<PublicBootstrapPayload>('/api/public/bootstrap'),
  getMeetings: () => apiRequest<{ meetings: Meeting[] }>('/api/public/meetings'),
  matchAttendanceMember: (meetingId: string, fullName: string, phone: string) =>
    apiRequest<{
      alreadyRegistered: boolean;
      previousAttendance: {
        age: number;
        village: string;
        education: string;
        employmentStatus: AttendanceRecord['employmentStatus'];
      } | null;
    }>('/api/attendance/match', {
      method: 'POST',
      body: JSON.stringify({ meetingId, fullName, phone }),
    }),
  submitAttendance: (payload: {
    meetingId: string;
    fullName: string;
    age: number;
    village: string;
    phone: string;
    education: string;
    ec?: string;
    heg?: string;
    acc?: string;
    employmentStatus: 'employed' | 'not-employed' | 'self-employed' | 'student';
  }) =>
    apiRequest<AttendanceRecord>('/api/attendance', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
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
  submitMembershipApplication: (
    payload: Omit<
      MembershipApplication,
      'id' | 'status' | 'submittedAt' | 'reviewNotes' | 'reviewedAt'
    >
  ) =>
    apiRequest<{ id: string; status: string }>(
      '/api/membership/apply',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      }
    ),
};

export const memberApi = {
  register: (payload: {
    fullName: string;
    email: string;
    password: string;
    role: 'member' | 'mentor';
    phone: string;
    district: string;
    sector: string;
    cell: string;
    consentAccepted: boolean;
  }) =>
    apiRequest<{ token: string; csrfToken: string; member: MemberProfile }>(
      '/api/member/register',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      }
    ),
  login: (payload: { email: string; password: string }) =>
    apiRequest<{ token: string; csrfToken: string; member: MemberProfile }>(
      '/api/member/login',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      }
    ),
  logout: () =>
    apiRequest<{ loggedOut: boolean }>('/api/member/logout', { method: 'POST' }),
  getSession: () =>
    apiRequest<{ authenticated: boolean; member?: MemberProfile; csrfToken?: string }>(
      '/api/member/session',
      { cache: 'no-store' }
    ),
  getMe: (token?: string | null) =>
    apiRequest<{ member: MemberProfile }>('/api/member/me', { cache: 'no-store' }, token),
  getAttendance: (token: string | null) =>
    apiRequest<{ attendance: MemberAttendanceRecord[] }>(
      '/api/member/attendance',
      { cache: 'no-store' },
      token
    ),
  confirmAttendance: (
    token: string | null,
    payload: {
      meetingId: string;
      age?: number;
      village?: string;
      education?: string;
      employmentStatus?: AttendanceRecord['employmentStatus'];
    }
  ) =>
    apiRequest<{ attendance: AttendanceRecord }>(
      '/api/member/attendance',
      { method: 'POST', body: JSON.stringify(payload) },
      token
    ),
  updateProfile: (
    token: string | null,
    payload: Partial<MemberProfile> & { onboardingConsentAccepted?: true }
  ) =>
    apiRequest<{ member: MemberProfile }>(
      '/api/member/profile',
      { method: 'PATCH', body: JSON.stringify(payload) },
      token
    ),
  applyOpportunity: (token: string | null, opportunityId: string) =>
    apiRequest<{ member: MemberProfile }>(
      `/api/member/opportunities/${opportunityId}/apply`,
      { method: 'POST' },
      token
    ),
  uploadFile: (
    token: string | null,
    file: File,
    options: { kind: 'avatar' | 'document'; title?: string; type?: string }
  ) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('kind', options.kind);
    if (options.title) formData.append('title', options.title);
    if (options.type) formData.append('type', options.type);
    return apiRequest<{
      member: MemberProfile;
      upload: CloudinaryUploadResult;
      document?: MemberDocument;
    }>('/api/member/media/upload', { method: 'POST', body: formData }, token);
  },
  deleteFile: (token: string | null, publicId: string) =>
    apiRequest<{ member: MemberProfile }>(
      '/api/member/media',
      { method: 'DELETE', body: JSON.stringify({ publicId }) },
      token
    ),
};

export interface AdminSessionUserResponse {
  sub: string;
  email: string;
  name: string;
  role: string;
  permissions: AdminPermission[];
}

export interface AdminAuthStatus {
  adminConfigured: boolean;
  hasEnvPasscode: boolean;
  registrationOpen: boolean;
  authenticated: boolean;
  permissions: AdminPermission[];
  user: AdminSessionUserResponse | null;
  csrfToken?: string;
}

export interface AdminOverviewPayload {
  pages: CmsPage[];
  programs: Program[];
  projects: Project[];
  news: NewsArticle[];
  opportunities: Opportunity[];
  partners: Partner[];
  media: MediaAsset[];
  teamUnits: TeamUnit[];
  members: MemberProfile[];
  applications: MembershipApplication[];
  inquiries: ContactInquiry[];
  meetings: Meeting[];
  attendance: AttendanceRecord[];
  auditLogs: AuditLogEntry[];
  settings: SiteSettings | null;
  admins: AdminUser[];
  roles: AdminRole[];
  permissions: AdminPermission[];
}

export interface CloudinaryUploadResult {
  url: string;
  publicId: string;
  width?: number;
  height?: number;
  format?: string;
  bytes?: number;
}

export const adminApi = {
  getAuthStatus: (token?: string | null) =>
    apiRequest<AdminAuthStatus>('/api/auth/status', {}, token),
  bootstrapAdmin: (payload: { name: string; email: string; password: string }) =>
    apiRequest<{
      token: string;
      csrfToken: string;
      permissions: AdminPermission[];
      user: AdminSessionUserResponse;
    }>('/api/auth/bootstrap-admin', { method: 'POST', body: JSON.stringify(payload) }),
  registerAdmin: (payload: {
    name: string;
    email: string;
    password: string;
    passcode?: string;
  }) =>
    apiRequest<{
      token: string;
      csrfToken: string;
      permissions: AdminPermission[];
      user: AdminSessionUserResponse;
    }>('/api/auth/register-admin', { method: 'POST', body: JSON.stringify(payload) }),
  login: (payload: { email?: string; password: string }) =>
    apiRequest<{
      token: string;
      csrfToken: string;
      permissions: AdminPermission[];
      user: AdminSessionUserResponse;
    }>('/api/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  logout: () => apiRequest<{ loggedOut: boolean }>('/api/admin/logout', { method: 'POST' }),
  getOverview: (token: string | null) =>
    apiRequest<AdminOverviewPayload>('/api/admin/overview', {}, token),
  uploadImage: (token: string | null, file: File) => {
    const formData = new FormData();
    formData.append('image', file);
    return apiRequest<CloudinaryUploadResult>(
      '/api/admin/media/upload',
      { method: 'POST', body: formData },
      token
    );
  },
  createPage: (token: string | null, payload: Partial<CmsPage>) =>
    apiRequest<CmsPage>('/api/admin/pages', { method: 'POST', body: JSON.stringify(payload) }, token),
  updatePage: (token: string | null, id: string, payload: Partial<CmsPage>) =>
    apiRequest<CmsPage>(`/api/admin/pages/${id}`, { method: 'PUT', body: JSON.stringify(payload) }, token),
  deletePage: (token: string | null, id: string) =>
    apiRequest<{ deleted: boolean }>(`/api/admin/pages/${id}`, { method: 'DELETE' }, token),
  createProgram: (token: string | null, payload: Partial<Program>) =>
    apiRequest<Program>('/api/admin/programs', { method: 'POST', body: JSON.stringify(payload) }, token),
  updateProgram: (token: string | null, id: string, payload: Partial<Program>) =>
    apiRequest<Program>(`/api/admin/programs/${id}`, { method: 'PUT', body: JSON.stringify(payload) }, token),
  deleteProgram: (token: string | null, id: string) =>
    apiRequest<{ deleted: boolean }>(`/api/admin/programs/${id}`, { method: 'DELETE' }, token),
  createProject: (token: string | null, payload: Partial<Project>) =>
    apiRequest<Project>('/api/admin/projects', { method: 'POST', body: JSON.stringify(payload) }, token),
  updateProject: (token: string | null, id: string, payload: Partial<Project>) =>
    apiRequest<Project>(`/api/admin/projects/${id}`, { method: 'PUT', body: JSON.stringify(payload) }, token),
  deleteProject: (token: string | null, id: string) =>
    apiRequest<{ deleted: boolean }>(`/api/admin/projects/${id}`, { method: 'DELETE' }, token),
  createNews: (token: string | null, payload: Partial<NewsArticle>) =>
    apiRequest<NewsArticle>('/api/admin/news', { method: 'POST', body: JSON.stringify(payload) }, token),
  updateNews: (token: string | null, id: string, payload: Partial<NewsArticle>) =>
    apiRequest<NewsArticle>(`/api/admin/news/${id}`, { method: 'PUT', body: JSON.stringify(payload) }, token),
  deleteNews: (token: string | null, id: string) =>
    apiRequest<{ deleted: boolean }>(`/api/admin/news/${id}`, { method: 'DELETE' }, token),
  createOpportunity: (token: string | null, payload: Partial<Opportunity>) =>
    apiRequest<Opportunity>('/api/admin/opportunities', { method: 'POST', body: JSON.stringify(payload) }, token),
  updateOpportunity: (token: string | null, id: string, payload: Partial<Opportunity>) =>
    apiRequest<Opportunity>(`/api/admin/opportunities/${id}`, { method: 'PUT', body: JSON.stringify(payload) }, token),
  deleteOpportunity: (token: string | null, id: string) =>
    apiRequest<{ deleted: boolean }>(`/api/admin/opportunities/${id}`, { method: 'DELETE' }, token),
  reviewApplication: (
    token: string | null,
    id: string,
    payload: { status: 'pending' | 'approved' | 'needs_info' | 'declined'; reviewNotes?: string }
  ) =>
    apiRequest<MembershipApplication>(
      `/api/admin/applications/${id}`,
      { method: 'PATCH', body: JSON.stringify(payload) },
      token
    ),
  updateMemberAdmin: (
    token: string | null,
    id: string,
    payload: { status?: 'pending' | 'approved' | 'suspended'; role?: 'member' | 'mentor'; verifyAchievementId?: string }
  ) =>
    apiRequest<MemberProfile>(
      `/api/admin/members/${id}`,
      { method: 'PATCH', body: JSON.stringify(payload) },
      token
    ),
  createMemberAdmin: (
    token: string | null,
    payload: {
      fullName: string;
      email: string;
      password: string;
      role: 'member' | 'mentor';
      phone: string;
      district: string;
      status?: 'pending' | 'approved';
    }
  ) =>
    apiRequest<MemberProfile>(
      '/api/admin/members',
      { method: 'POST', body: JSON.stringify(payload) },
      token
    ),
  deleteMemberAdmin: (token: string | null, id: string) =>
    apiRequest<{ deleted: boolean }>(`/api/admin/members/${id}`, { method: 'DELETE' }, token),
  createTeamUnit: (token: string | null, payload: Partial<TeamUnit>) =>
    apiRequest<TeamUnit>('/api/admin/team-units', { method: 'POST', body: JSON.stringify(payload) }, token),
  updateTeamUnit: (token: string | null, id: string, payload: Partial<TeamUnit>) =>
    apiRequest<TeamUnit>(`/api/admin/team-units/${id}`, { method: 'PUT', body: JSON.stringify(payload) }, token),
  deleteTeamUnit: (token: string | null, id: string) =>
    apiRequest<{ deleted: boolean }>(`/api/admin/team-units/${id}`, { method: 'DELETE' }, token),
  createPartner: (token: string | null, payload: Partial<Partner>) =>
    apiRequest<Partner>('/api/admin/partners', { method: 'POST', body: JSON.stringify(payload) }, token),
  updatePartner: (token: string | null, id: string, payload: Partial<Partner>) =>
    apiRequest<Partner>(`/api/admin/partners/${id}`, { method: 'PUT', body: JSON.stringify(payload) }, token),
  deletePartner: (token: string | null, id: string) =>
    apiRequest<{ deleted: boolean }>(`/api/admin/partners/${id}`, { method: 'DELETE' }, token),
  createMedia: (token: string | null, payload: Partial<MediaAsset>) =>
    apiRequest<MediaAsset>('/api/admin/media', { method: 'POST', body: JSON.stringify(payload) }, token),
  updateMedia: (token: string | null, id: string, payload: Partial<MediaAsset>) =>
    apiRequest<MediaAsset>(`/api/admin/media/${id}`, { method: 'PUT', body: JSON.stringify(payload) }, token),
  deleteMedia: (token: string | null, id: string) =>
    apiRequest<{ deleted: boolean }>(`/api/admin/media/${id}`, { method: 'DELETE' }, token),
  createMeeting: (token: string | null, payload: Partial<Meeting>) =>
    apiRequest<Meeting>('/api/admin/meetings', { method: 'POST', body: JSON.stringify(payload) }, token),
  updateMeeting: (token: string | null, id: string, payload: Partial<Meeting>) =>
    apiRequest<Meeting>(`/api/admin/meetings/${id}`, { method: 'PUT', body: JSON.stringify(payload) }, token),
  deleteMeeting: (token: string | null, id: string) =>
    apiRequest<{ deleted: boolean }>(`/api/admin/meetings/${id}`, { method: 'DELETE' }, token),
  deleteAttendance: (token: string | null, id: string) =>
    apiRequest<{ deleted: boolean }>(`/api/admin/attendance/${id}`, { method: 'DELETE' }, token),
  updateInquiry: (token: string | null, id: string, status: 'new' | 'reviewed' | 'responded') =>
    apiRequest<ContactInquiry>(
      `/api/admin/inquiries/${id}`,
      { method: 'PATCH', body: JSON.stringify({ status }) },
      token
    ),
  updateSettings: (token: string | null, payload: Partial<SiteSettings>) =>
    apiRequest<SiteSettings>('/api/admin/settings', { method: 'PUT', body: JSON.stringify(payload) }, token),
  createAdminUser: (
    token: string | null,
    payload: { name: string; email: string; role: string; password: string }
  ) =>
    apiRequest<AdminUser>('/api/admin/users', { method: 'POST', body: JSON.stringify(payload) }, token),
  updateAdminUser: (
    token: string | null,
    id: string,
    payload: {
      name?: string;
      email?: string;
      role?: string;
      status?: 'active' | 'suspended';
      password?: string;
    }
  ) =>
    apiRequest<AdminUser>(
      `/api/admin/users/${id}`,
      { method: 'PATCH', body: JSON.stringify(payload) },
      token
    ),
  deleteAdminUser: (token: string | null, id: string) =>
    apiRequest<{ deleted: boolean }>(`/api/admin/users/${id}`, { method: 'DELETE' }, token),
  createAdminRole: (
    token: string | null,
    payload: { name: string; description?: string; permissions: AdminPermission[] }
  ) =>
    apiRequest<AdminRole>('/api/admin/roles', { method: 'POST', body: JSON.stringify(payload) }, token),
  updateAdminRole: (
    token: string | null,
    id: string,
    payload: { name?: string; description?: string; permissions?: AdminPermission[] }
  ) =>
    apiRequest<AdminRole>(
      `/api/admin/roles/${id}`,
      { method: 'PUT', body: JSON.stringify(payload) },
      token
    ),
  deleteAdminRole: (token: string | null, id: string) =>
    apiRequest<{ deleted: boolean }>(`/api/admin/roles/${id}`, { method: 'DELETE' }, token),
};
