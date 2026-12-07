import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import type { NextFunction, Request, RequestHandler, Response } from 'express';
import { SessionModel } from './models';
import { asyncHandler, HttpError, safeEqualHex, sha256 } from './http';
import {
  adminPermissionForRoute,
  getAdminPermissions,
  hasAdminPermission,
  type AdminPermission,
} from './roles';
import {
  ADMIN_CSRF_COOKIE,
  ADMIN_SESSION_COOKIE,
  MEMBER_CSRF_COOKIE,
  MEMBER_SESSION_COOKIE,
} from '../src/lib/sessionCookies';

const ISSUER = 'yetf-api';
const AUDIENCE = 'yetf-web';
const DEV_SECRET = crypto.randomBytes(48).toString('hex');

export type AuthRole = string;
export type AdminRole = string;
export type Realm = 'admin' | 'member';

export interface SessionClaims extends jwt.JwtPayload {
  sub: string;
  email: string;
  name: string;
  role: AuthRole;
  sid: string;
}

export interface AuthedRequest extends Request {
  auth?: SessionClaims;
}

export interface SessionUser {
  id: string;
  email: string;
  name: string;
  role: AuthRole;
}

function getSigningSecret(): string {
  const secret = process.env.JWT_SECRET?.trim() || process.env.SESSION_SECRET?.trim();
  if (secret && secret.length >= 32) return secret;
  if (process.env.NODE_ENV === 'production') {
    throw new Error('JWT_SECRET must be set to at least 32 characters in production');
  }
  return DEV_SECRET;
}

export function assertAuthConfiguration(): void {
  const secret = process.env.JWT_SECRET?.trim() || process.env.SESSION_SECRET?.trim();
  if (process.env.NODE_ENV === 'production' && (!secret || secret.length < 32)) {
    throw new Error('JWT_SECRET (32+ characters) is required in production');
  }
  if (!secret) {
    console.warn('JWT_SECRET is not set. Using an ephemeral development secret; sessions will reset on restart.');
  }
}

export function getSessionTtlSeconds(): number {
  const hours = Number(process.env.SESSION_TTL_HOURS || 12);
  if (!Number.isFinite(hours) || hours <= 0) return 12 * 60 * 60;
  return Math.min(Math.max(Math.floor(hours * 60 * 60), 900), 7 * 24 * 60 * 60);
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(password: string, storedHash: string): Promise<boolean> {
  if (!storedHash) return false;
  try {
    return await bcrypt.compare(password, storedHash);
  } catch {
    return false;
  }
}

export function verifyConstantTime(input: string, expected: string): boolean {
  const a = Buffer.from(input, 'utf8');
  const b = Buffer.from(expected, 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function signToken(claims: Omit<SessionClaims, 'exp' | 'iat' | 'iss' | 'aud'>, ttlSeconds: number): string {
  return jwt.sign(claims, getSigningSecret(), {
    algorithm: 'HS256',
    expiresIn: ttlSeconds,
    issuer: ISSUER,
    audience: AUDIENCE,
  });
}

function verifyToken(token: string): SessionClaims | null {
  try {
    const decoded = jwt.verify(token, getSigningSecret(), {
      algorithms: ['HS256'],
      issuer: ISSUER,
      audience: AUDIENCE,
    });
    if (typeof decoded === 'string') return null;
    const payload = decoded as SessionClaims;
    if (!payload.sub || !payload.sid || !payload.role) return null;
    return payload;
  } catch {
    return null;
  }
}

export interface ApplicantChatClaims extends jwt.JwtPayload {
  applicationId: string;
  scope: 'applicant-chat';
}

export function signApplicantChatToken(applicationId: string): string {
  return jwt.sign({ sub: applicationId, applicationId, scope: 'applicant-chat' }, getSigningSecret(), {
    algorithm: 'HS256',
    expiresIn: '7d',
    issuer: ISSUER,
    audience: AUDIENCE,
  });
}

export function verifyApplicantChatToken(token: string): ApplicantChatClaims | null {
  try {
    const decoded = jwt.verify(token, getSigningSecret(), {
      algorithms: ['HS256'],
      issuer: ISSUER,
      audience: AUDIENCE,
    });
    if (typeof decoded === 'string') return null;
    const payload = decoded as ApplicantChatClaims;
    if (payload.scope !== 'applicant-chat' || !payload.applicationId) return null;
    return payload;
  } catch {
    return null;
  }
}

export async function verifySessionToken(token: string, realm: Realm): Promise<SessionClaims | null> {
  const payload = verifyToken(token);
  if (!payload) return null;

  if (realm === 'admin') {
    if (!payload.role || payload.role === 'member') return null;
  } else if (payload.role !== 'member') {
    return null;
  }

  const session = await SessionModel.findOne({ jti: payload.sid, realm });
  if (!session) return null;
  if (session.revokedAt) return null;
  if (session.expiresAt.getTime() <= Date.now()) return null;
  if (!safeEqualHex(sha256(token), session.tokenHash)) return null;

  return payload;
}

function extractBearer(req: Request): string | undefined {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return undefined;
  return header.slice('Bearer '.length).trim() || undefined;
}

function cookieNames(realm: Realm): { session: string; csrf: string } {
  return realm === 'admin'
    ? { session: ADMIN_SESSION_COOKIE, csrf: ADMIN_CSRF_COOKIE }
    : { session: MEMBER_SESSION_COOKIE, csrf: MEMBER_CSRF_COOKIE };
}

function cookieOptions(maxAgeSeconds: number) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: (process.env.NODE_ENV === 'production' ? 'none' : 'lax') as 'none' | 'lax',
    path: '/',
    maxAge: maxAgeSeconds * 1000,
  };
}

function setSessionCookies(
  res: Response,
  realm: Realm,
  token: string,
  csrfToken: string,
  ttlSeconds: number
): void {
  const names = cookieNames(realm);
  res.cookie(names.session, token, cookieOptions(ttlSeconds));
  res.cookie(names.csrf, csrfToken, {
    ...cookieOptions(ttlSeconds),
    httpOnly: false,
  });
}

export function clearSessionCookies(res: Response, realm: Realm): void {
  const names = cookieNames(realm);
  const clearOptions = {
    path: '/',
    secure: process.env.NODE_ENV === 'production',
    sameSite: (process.env.NODE_ENV === 'production' ? 'none' : 'lax') as 'none' | 'lax',
  };
  res.clearCookie(names.session, clearOptions);
  res.clearCookie(names.csrf, clearOptions);
}

export async function createSession(
  user: SessionUser,
  realm: Realm,
  req: Request,
  res: Response
): Promise<{ token: string; csrfToken: string; expiresAt: string }> {
  const ttlSeconds = getSessionTtlSeconds();
  const jti = crypto.randomUUID();
  const csrfToken = crypto.randomBytes(32).toString('hex');
  const token = signToken(
    {
      sub: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      sid: jti,
    },
    ttlSeconds
  );

  const decoded = jwt.decode(token) as jwt.JwtPayload | null;
  const expiresAt = new Date((decoded?.exp || Math.floor(Date.now() / 1000) + ttlSeconds) * 1000);

  await SessionModel.create({
    jti,
    userId: user.id,
    realm,
    email: user.email,
    name: user.name,
    role: user.role,
    tokenHash: sha256(token),
    csrfHash: sha256(csrfToken),
    ip: req.ip || '',
    userAgent: req.get('user-agent') || '',
    expiresAt,
    lastSeenAt: new Date(),
  });

  setSessionCookies(res, realm, token, csrfToken, ttlSeconds);

  return { token, csrfToken, expiresAt: expiresAt.toISOString() };
}

export async function resolveSession(
  req: Request,
  realm: Realm
): Promise<{ payload: SessionClaims; session: InstanceType<typeof SessionModel>; source: 'bearer' | 'cookie' } | null> {
  const bearer = extractBearer(req);
  const names = cookieNames(realm);
  const cookieToken = req.cookies?.[names.session] as string | undefined;
  const token = bearer || cookieToken;
  if (!token) return null;

  const payload = verifyToken(token);
  if (!payload) return null;

  if (realm === 'admin') {
    if (!payload.role || payload.role === 'member') return null;
  } else if (payload.role !== 'member') {
    return null;
  }

  const session = await SessionModel.findOne({ jti: payload.sid, realm });
  if (!session) return null;
  if (session.revokedAt) return null;
  if (session.expiresAt.getTime() <= Date.now()) return null;
  if (!safeEqualHex(sha256(token), session.tokenHash)) return null;

  if (!bearer && !['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
    const csrfHeader = req.get('x-csrf-token');
    if (!csrfHeader || !safeEqualHex(sha256(csrfHeader), session.csrfHash)) {
      throw new HttpError(403, 'Invalid or missing CSRF token');
    }
  }

  if (Date.now() - session.lastSeenAt.getTime() > 60 * 60 * 1000) {
    session.lastSeenAt = new Date();
    await session.save();
  }

  return { payload, session, source: bearer ? 'bearer' : 'cookie' };
}

export function requireAuth(realm: Realm, allowedRoles?: AuthRole[]): RequestHandler {
  return asyncHandler(async (req, res, next: NextFunction) => {
    const resolved = await resolveSession(req, realm);
    if (!resolved) {
      throw new HttpError(
        401,
        realm === 'admin' ? 'Administrator authentication required' : 'Member authentication required'
      );
    }
    if (allowedRoles && !allowedRoles.includes(resolved.payload.role)) {
      throw new HttpError(403, 'You do not have permission to perform this action');
    }
    (req as AuthedRequest).auth = resolved.payload;
    next();
  });
}

export function requirePermission(permission: AdminPermission): RequestHandler {
  return asyncHandler(async (req, _res, next: NextFunction) => {
    const auth = (req as AuthedRequest).auth;
    if (!auth) throw new HttpError(401, 'Administrator authentication required');
    const permissions = await getAdminPermissions(auth.role);
    if (!hasAdminPermission(permissions, permission)) {
      throw new HttpError(403, 'You do not have permission to perform this action');
    }
    next();
  });
}

export function requireRoutePermission(): RequestHandler {
  return asyncHandler(async (req, _res, next: NextFunction) => {
    const auth = (req as AuthedRequest).auth;
    if (!auth) throw new HttpError(401, 'Administrator authentication required');
    const permission = adminPermissionForRoute(req.method, req.originalUrl);
    if (!permission) {
      next();
      return;
    }
    const permissions = await getAdminPermissions(auth.role);
    if (!hasAdminPermission(permissions, permission)) {
      throw new HttpError(403, 'You do not have permission to perform this action');
    }
    next();
  });
}

export async function revokeSessionFromRequest(req: Request, res: Response, realm: Realm): Promise<void> {
  const bearer = extractBearer(req);
  const names = cookieNames(realm);
  const token = bearer || (req.cookies?.[names.session] as string | undefined);
  if (token) {
    try {
      const decoded = jwt.decode(token) as jwt.JwtPayload | null;
      const jti = typeof decoded?.sid === 'string' ? decoded.sid : undefined;
      if (jti) {
        await SessionModel.updateOne(
          { jti, realm },
          { $set: { revokedAt: new Date() } }
        );
      }
    } catch {
      // Cookie is cleared below even when the token cannot be decoded.
    }
  }
  clearSessionCookies(res, realm);
}

export async function revokeAllUserSessions(userId: string, realm?: Realm): Promise<void> {
  await SessionModel.updateMany(
    { userId, ...(realm ? { realm } : {}) },
    { $set: { revokedAt: new Date() } }
  );
}

export function isAccountLocked(account: { lockedUntil?: Date | null }): boolean {
  return Boolean(account.lockedUntil && account.lockedUntil.getTime() > Date.now());
}

export async function recordFailedLogin(account: {
  failedLoginAttempts?: number;
  lockedUntil?: Date | null;
  save: () => Promise<unknown>;
}): Promise<void> {
  account.failedLoginAttempts = (account.failedLoginAttempts || 0) + 1;
  if (account.failedLoginAttempts >= 5) {
    account.lockedUntil = new Date(Date.now() + 15 * 60 * 1000);
  }
  await account.save();
}

export async function clearFailedLogins(account: {
  failedLoginAttempts?: number;
  lockedUntil?: Date | null;
  save: () => Promise<unknown>;
}): Promise<void> {
  if (account.failedLoginAttempts || account.lockedUntil) {
    account.failedLoginAttempts = 0;
    account.lockedUntil = null;
    await account.save();
  }
}
