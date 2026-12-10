export const ADMIN_SESSION_COOKIE = 'yetf.admin.sid';
export const MEMBER_SESSION_COOKIE = 'yetf.member.sid';
export const ADMIN_CSRF_COOKIE = 'yetf.admin.csrf';
export const MEMBER_CSRF_COOKIE = 'yetf.member.csrf';

export const COOKIE_SESSION_SENTINEL = '__cookie_session__';

const csrfTokens = new Map<string, string>();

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

export function rememberCsrfToken(name: string, token: string | null | undefined): void {
  if (token) {
    csrfTokens.set(name, token);
  } else {
    csrfTokens.delete(name);
  }
}

export function readCsrfToken(name: string): string | null {
  return csrfTokens.get(name) ?? readCookie(name);
}
