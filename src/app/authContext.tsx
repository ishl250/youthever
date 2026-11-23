import React, { createContext, useContext, useState } from 'react';
import type { MemberProfile } from '../types/foundation';

interface AdminSessionUser {
  sub: string;
  email: string;
  name: string;
  role: string;
}

interface AuthContextValue {
  adminToken: string | null;
  adminUser: AdminSessionUser | null;
  setAdminSession: (token: string | null, user: AdminSessionUser | null) => void;
  memberToken: string | null;
  memberProfile: MemberProfile | null;
  setMemberSession: (token: string | null, member: MemberProfile | null) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  // Held strictly in JS/React memory per security guidelines (never localStorage/sessionStorage)
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [adminUser, setAdminUser] = useState<AdminSessionUser | null>(null);
  const [memberToken, setMemberToken] = useState<string | null>(null);
  const [memberProfile, setMemberProfile] = useState<MemberProfile | null>(null);

  const setAdminSession = (token: string | null, user: AdminSessionUser | null) => {
    setAdminToken(token);
    setAdminUser(user);
  };

  const setMemberSession = (token: string | null, member: MemberProfile | null) => {
    setMemberToken(token);
    setMemberProfile(member);
  };

  return (
    <AuthContext.Provider
      value={{
        adminToken,
        adminUser,
        setAdminSession,
        memberToken,
        memberProfile,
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
