export const ADMIN_SESSION_COOKIE = 'yetf.admin.sid';
export const MEMBER_SESSION_COOKIE = 'yetf.member.sid';
export const ADMIN_CSRF_COOKIE = 'yetf.admin.csrf';
export const MEMBER_CSRF_COOKIE = 'yetf.member.csrf';

export const COOKIE_SESSION_SENTINEL = '__cookie_session__';

export function readCookie(name: string): string | null {
  if (typeof document === 'undefined') return null;
  const prefix = `${name}=`;
  for (const part of document.cookie.split(';')) {
    const trimmed = part.trim();
    if (trimmed.startsWith(prefix)) {
      return decodeURIComponent(trimmed.slice(prefix.length));
    }
  }
  return null;
}
