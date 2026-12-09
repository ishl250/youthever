import React, { createContext, useContext, useEffect, useState } from 'react';
import type { AdminPermission, MemberProfile } from '../types/foundation';
import type { AdminSessionUserResponse } from '../services/api';
import { adminApi, memberApi } from '../services/api';
import {
  ADMIN_CSRF_COOKIE,
  COOKIE_SESSION_SENTINEL,
  MEMBER_CSRF_COOKIE,
  readCookie,
} from '../lib/sessionCookies';

type AdminSessionUser = AdminSessionUserResponse;

interface AuthContextValue {
  adminToken: string | null;
  adminUser: AdminSessionUser | null;
  adminPermissions: AdminPermission[];
  adminRestoring: boolean;
  setAdminSession: (token: string | null, user: AdminSessionUser | null) => void;
  canAdmin: (permission: AdminPermission) => boolean;
  memberToken: string | null;
  memberProfile: MemberProfile | null;
  memberRestoring: boolean;
  setMemberSession: (token: string | null, member: MemberProfile | null) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  // Held strictly in JS/React memory per security guidelines (never localStorage/sessionStorage)
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [adminUser, setAdminUser] = useState<AdminSessionUser | null>(null);
  const [adminRestoring, setAdminRestoring] = useState(true);
  const [memberToken, setMemberToken] = useState<string | null>(null);
  const [memberProfile, setMemberProfile] = useState<MemberProfile | null>(null);
  const [memberRestoring, setMemberRestoring] = useState(true);

  useEffect(() => {
    let cancelled = false;
    const restoreAdmin = Boolean(readCookie(ADMIN_CSRF_COOKIE));
    const restoreMember = Boolean(readCookie(MEMBER_CSRF_COOKIE));

    if (restoreAdmin) {
      adminApi
        .getAuthStatus()
        .then((status) => {
          if (!cancelled && status.authenticated && status.user) {
            setAdminToken(COOKIE_SESSION_SENTINEL);
            setAdminUser(status.user);
          }
        })
        .catch(() => undefined)
        .finally(() => {
          if (!cancelled) setAdminRestoring(false);
        });
    } else {
      setAdminRestoring(false);
    }

    if (restoreMember) {
      memberApi
        .getSession()
        .then((result) => {
          if (!cancelled && result.authenticated && result.member) {
            setMemberToken(COOKIE_SESSION_SENTINEL);
            setMemberProfile(result.member);
          }
        })
        .catch(() => undefined)
        .finally(() => {
          if (!cancelled) setMemberRestoring(false);
        });
    } else {
      setMemberRestoring(false);
    }

    return () => {
      cancelled = true;
    };
  }, []);

  const setAdminSession = (token: string | null, user: AdminSessionUser | null) => {
    setAdminToken(token);
    setAdminUser(user);
  };

  const setMemberSession = (token: string | null, member: MemberProfile | null) => {
    setMemberToken(token);
    setMemberProfile(member);
  };

  const adminPermissions = adminUser?.permissions || [];
  const canAdmin = (permission: AdminPermission) =>
    adminUser?.role === 'admin' || adminPermissions.includes(permission);

  return (
    <AuthContext.Provider
      value={{
        adminToken,
        adminUser,
        adminPermissions,
        adminRestoring,
        setAdminSession,
        canAdmin,
        memberToken,
        memberProfile,
        memberRestoring,
        setMemberSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
