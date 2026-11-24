export const ADMIN_PERMISSION_KEYS = [
  'dashboard.view',
  'content.pages',
  'content.programs',
  'content.projects',
  'content.news',
  'content.opportunities',
  'members.manage',
  'applications.review',
  'inquiries.manage',
  'meetings.manage',
  'media.manage',
  'partners.manage',
  'settings.manage',
  'admins.manage',
  'audit.view',
] as const;

export type AdminPermission = (typeof ADMIN_PERMISSION_KEYS)[number];

export interface AdminPermissionDefinition {
  key: AdminPermission;
  label: string;
  description: string;
  group: string;
}

export const ADMIN_PERMISSIONS: AdminPermissionDefinition[] = [
  {
    key: 'dashboard.view',
    label: 'View dashboard',
    description: 'See overview totals and recent activity.',
    group: 'Overview',
  },
  {
    key: 'content.pages',
    label: 'Manage pages',
    description: 'Create and edit public website pages.',
    group: 'Content',
  },
  {
    key: 'content.programs',
    label: 'Manage programs',
    description: 'Create and edit programs and approval state.',
    group: 'Content',
  },
  {
    key: 'content.projects',
    label: 'Manage projects',
    description: 'Create and edit impact projects.',
    group: 'Content',
  },
  {
    key: 'content.news',
    label: 'Manage news',
    description: 'Publish and edit news articles.',
    group: 'Content',
  },
  {
    key: 'content.opportunities',
    label: 'Manage opportunities',
    description: 'Publish and edit youth opportunities.',
    group: 'Content',
  },
  {
    key: 'members.manage',
    label: 'Manage members',
    description: 'Review, approve, suspend, and edit member profiles.',
    group: 'People',
  },
  {
    key: 'applications.review',
    label: 'Review applications',
    description: 'Approve, decline, or request more membership information.',
    group: 'People',
  },
  {
    key: 'inquiries.manage',
    label: 'Manage inquiries',
    description: 'Review contact, mentorship, and partnership messages.',
    group: 'People',
  },
  {
    key: 'meetings.manage',
    label: 'Manage meetings & attendance',
    description: 'Create meetings, update status, export attendance, and delete records.',
    group: 'Operations',
  },
  {
    key: 'media.manage',
    label: 'Manage media',
    description: 'Upload and curate the public media library.',
    group: 'Operations',
  },
  {
    key: 'partners.manage',
    label: 'Manage partners',
    description: 'Add and edit verified partners and collaborators.',
    group: 'Operations',
  },
  {
    key: 'settings.manage',
    label: 'Manage settings',
    description: 'Change contact details, announcement, and registration settings.',
    group: 'Administration',
  },
  {
    key: 'admins.manage',
    label: 'Manage administrators & roles',
    description: 'Create accounts, assign roles, and define permissions.',
    group: 'Administration',
  },
  {
    key: 'audit.view',
    label: 'View audit log',
    description: 'See the latest administrative and system activity.',
    group: 'Administration',
  },
];

export const ALL_ADMIN_PERMISSIONS: AdminPermission[] = [...ADMIN_PERMISSION_KEYS];

export const ADMIN_PERMISSION_LABELS: Record<AdminPermission, string> = Object.fromEntries(
  ADMIN_PERMISSIONS.map((permission) => [permission.key, permission.label])
) as Record<AdminPermission, string>;

export interface DefaultAdminRole {
  id: string;
  name: string;
  description: string;
  permissions: AdminPermission[];
  isSystem: boolean;
}

export const DEFAULT_ADMIN_ROLES: DefaultAdminRole[] = [
  {
    id: 'admin',
    name: 'Primary Administrator',
    description: 'Full access to every dashboard area, account, role, and permission.',
    permissions: ALL_ADMIN_PERMISSIONS,
    isSystem: true,
  },
  {
    id: 'editor',
    name: 'Bilingual Content Editor',
    description: 'Maintains public pages, programs, projects, news, opportunities, and media.',
    permissions: [
      'dashboard.view',
      'content.pages',
      'content.programs',
      'content.projects',
      'content.news',
      'content.opportunities',
      'media.manage',
    ],
    isSystem: true,
  },
  {
    id: 'reviewer',
    name: 'Membership Reviewer',
    description: 'Reviews applications, member profiles, inquiries, meetings, and attendance.',
    permissions: [
      'dashboard.view',
      'members.manage',
      'applications.review',
      'inquiries.manage',
      'meetings.manage',
    ],
    isSystem: true,
  },
];

export function isAdminPermission(value: string): value is AdminPermission {
  return (ADMIN_PERMISSION_KEYS as readonly string[]).includes(value);
}

export function normalizePermissions(values: string[]): AdminPermission[] {
  return Array.from(new Set(values.filter(isAdminPermission)));
}

export function getDefaultAdminRole(roleId: string): DefaultAdminRole | null {
  return DEFAULT_ADMIN_ROLES.find((role) => role.id === roleId) || null;
}
