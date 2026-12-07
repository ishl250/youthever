import { AdminRoleModel } from './models';
import {
  ALL_ADMIN_PERMISSIONS,
  DEFAULT_ADMIN_ROLES,
  getDefaultAdminRole,
  normalizePermissions,
  type AdminPermission,
} from '../src/lib/adminPermissions';

export { ALL_ADMIN_PERMISSIONS, DEFAULT_ADMIN_ROLES, type AdminPermission };

export function hasAdminPermission(
  permissions: readonly string[],
  permission: AdminPermission
): boolean {
  return permissions.includes(permission) || permissions.includes('*');
}

export async function ensureDefaultAdminRoles(): Promise<void> {
  const now = new Date().toISOString();
  await AdminRoleModel.bulkWrite(
    DEFAULT_ADMIN_ROLES.map((role) => ({
      updateOne: {
        filter: { id: role.id },
        update: {
          $setOnInsert: {
            ...role,
            createdAt: now,
            updatedAt: now,
          },
        },
        upsert: true,
      },
    })),
    { ordered: false }
  );
}

export async function getAdminPermissions(roleId: string): Promise<AdminPermission[]> {
  if (roleId === 'admin') return [...ALL_ADMIN_PERMISSIONS];
  const role = await AdminRoleModel.findOne({ id: roleId }).lean();
  if (role?.permissions?.length) {
    return normalizePermissions(role.permissions);
  }
  return getDefaultAdminRole(roleId)?.permissions || [];
}

export async function getAdminRole(roleId: string) {
  await ensureDefaultAdminRoles();
  const role = await AdminRoleModel.findOne({ id: roleId }).lean();
  if (role) return role;
  return getDefaultAdminRole(roleId);
}

export async function adminRoleExists(roleId: string): Promise<boolean> {
  if (roleId === 'admin') return true;
  if (getDefaultAdminRole(roleId)) return true;
  return Boolean(await AdminRoleModel.exists({ id: roleId }));
}

export async function listAdminRoles() {
  await ensureDefaultAdminRoles();
  return AdminRoleModel.find().sort({ isSystem: -1, name: 1 });
}

export function adminPermissionForRoute(method: string, path: string): AdminPermission | null {
  const pathname = path.split('?')[0];
  const route = pathname.replace(/^\/api\/admin(?=\/|$)/, '') || '/';
  const isRead = method === 'GET' || method === 'HEAD' || method === 'OPTIONS';

  if (route === '/' || route.startsWith('/overview')) return null;
  if (route.startsWith('/roles') || route.startsWith('/users')) return 'admins.manage';
  if (route.startsWith('/settings')) return 'settings.manage';
  if (route.startsWith('/media')) return 'media.manage';
  if (route.startsWith('/partners')) return 'partners.manage';
  if (route.startsWith('/members')) return 'members.manage';
  if (route.startsWith('/applications')) return 'applications.review';
  if (route.startsWith('/inquiries')) return 'inquiries.manage';
  if (route.startsWith('/meetings') || route.startsWith('/attendance')) {
    return 'meetings.manage';
  }
  if (route.startsWith('/pages')) return 'content.pages';
  if (route.startsWith('/team-units')) return 'content.pages';
  if (route.startsWith('/programs')) return 'content.programs';
  if (route.startsWith('/projects')) return 'content.projects';
  if (route.startsWith('/news')) return 'content.news';
  if (route.startsWith('/opportunities')) return 'content.opportunities';
  if (route.startsWith('/audit')) return 'audit.view';
  return isRead ? null : 'admins.manage';
}

export function toRoleId(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
}
