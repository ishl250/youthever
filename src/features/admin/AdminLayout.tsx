import React, { useEffect, useState } from 'react';
import { Link, NavLink, Navigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  BriefcaseBusiness,
  CalendarCheck,
  FileText,
  FolderKanban,
  GraduationCap,
  Handshake,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  Menu,
  Newspaper,
  Settings,
  Users,
  X,
} from 'lucide-react';
import { Button } from '@/src/components/ui/button';
import { PageLoader } from '@/src/components/ui/PageLoader';
import { LanguageSwitcher } from '@/src/components/navigation/LanguageSwitcher';
import { useAuth } from '@/src/app/authContext';
import { adminApi, ApiError } from '@/src/services/api';
import { useAdminOverview } from '@/src/hooks/useFoundationData';
import { cn } from '@/src/lib/utils';
import { prefetchRoute } from '@/src/app/routePrefetch';
import type { AdminPermission } from '@/src/types/foundation';

export function AdminLayout({ children }: { children: React.ReactNode }) {
  const { t } = useTranslation(['dashboard', 'navigation']);
  const location = useLocation();
  const { adminToken, adminUser, adminRestoring, setAdminSession, canAdmin } = useAuth();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const { data, isLoading, isError, error, refetch } = useAdminOverview();
  const unauthorized = isError && error instanceof ApiError && error.status === 401;

  useEffect(() => {
    if (unauthorized) {
      setAdminSession(null, null);
    }
  }, [unauthorized]);

  if (adminRestoring) {
    return (
      <PageLoader
        label={t('common:loading')}
        detail={t('dashboard:admin.restoringSession')}
      />
    );
  }

  if (!adminToken || unauthorized) {
    return (
      <Navigate
        to="/admin/login"
        replace
        state={{ from: `${location.pathname}${location.search}${location.hash}` }}
      />
    );
  }

  if (isLoading) {
    return (
      <PageLoader
        label={t('common:loading')}
        detail={t('dashboard:admin.loadingDashboardData')}
      />
    );
  }

  if (isError || !data) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F6F8F5] p-4">
        <div role="alert" className="w-full max-w-lg space-y-4 rounded-2xl border border-red-200 bg-white p-6 shadow-sm">
          <div>
            <h1 className="font-display text-xl font-bold text-[#0B100D]">
              {t('dashboard:admin.apiUnavailableTitle')}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[#4B5A52]">
              {t('dashboard:admin.apiUnavailableDescription')}
            </p>
            {error instanceof Error && (
              <p className="mt-2 break-words text-xs text-[#5C6B63]">{error.message}</p>
            )}
          </div>
          <Button type="button" onClick={() => void refetch()}>
            {t('dashboard:admin.retryConnection')}
          </Button>
        </div>
      </div>
    );
  }

  const handleSignOut = async () => {
    try {
      await adminApi.logout();
    } catch {
      // Local session is cleared even if the server session already expired.
    } finally {
      setAdminSession(null, null);
    }
  };

  const allNavItems: Array<{
    to: string;
    label: string;
    icon: typeof LayoutDashboard;
    permission: AdminPermission;
  }> = [
    { to: '/admin/dashboard', label: t('dashboard:admin.nav.dashboard'), icon: LayoutDashboard, permission: 'dashboard.view' },
    { to: '/admin/pages', label: t('dashboard:admin.nav.pages'), icon: FileText, permission: 'content.pages' },
    { to: '/admin/team', label: t('dashboard:admin.nav.team'), icon: Users, permission: 'content.pages' },
    { to: '/admin/programs', label: t('dashboard:admin.nav.programs'), icon: GraduationCap, permission: 'content.programs' },
    { to: '/admin/projects', label: t('dashboard:admin.nav.projects'), icon: FolderKanban, permission: 'content.projects' },
    { to: '/admin/news', label: t('dashboard:admin.nav.news'), icon: Newspaper, permission: 'content.news' },
    { to: '/admin/opportunities', label: t('dashboard:admin.nav.opportunities'), icon: BriefcaseBusiness, permission: 'content.opportunities' },
    { to: '/admin/members', label: t('dashboard:admin.nav.members'), icon: Users, permission: 'members.manage' },
    { to: '/admin/mentorship', label: t('dashboard:admin.nav.mentorship'), icon: MessageSquare, permission: 'inquiries.manage' },
    { to: '/admin/meetings', label: t('dashboard:admin.nav.meetings'), icon: CalendarCheck, permission: 'meetings.manage' },
    { to: '/admin/media', label: t('dashboard:admin.nav.media'), icon: ImageIcon, permission: 'media.manage' },
    { to: '/admin/partners', label: t('dashboard:admin.nav.partners'), icon: Handshake, permission: 'partners.manage' },
    { to: '/admin/settings', label: t('dashboard:admin.nav.settings'), icon: Settings, permission: 'settings.manage' },
  ];
  const navItems = allNavItems.filter((item) => canAdmin(item.permission));

  return (
    <div className="min-h-screen bg-[#F6F8F5]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-50 focus:rounded-md focus:bg-[#174B3A] focus:px-4 focus:py-2 focus:text-sm focus:text-white"
      >
        {t('navigation:skipToContent')}
      </a>
      <aside className="w-full lg:fixed lg:inset-y-0 lg:left-0 lg:z-40 lg:h-screen lg:w-64 bg-white border-b lg:border-b-0 lg:border-r border-[#DDE7E0] shrink-0 flex flex-col">
        <div className="h-16 px-5 border-b border-[#DDE7E0] flex items-center justify-between">
          <Link to="/admin/dashboard" className="font-display font-bold text-[#174B3A] text-base">
            {t('dashboard:admin.brandLabel')}
          </Link>
          <div className="flex items-center gap-3">
            <span className="text-xs font-medium text-[#4B5A52]">{adminUser?.role}</span>
            <button
              type="button"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#DDE7E0] text-[#174B3A] lg:hidden"
              aria-label={
                mobileNavOpen
                  ? t('navigation:closeMenu')
                  : t('navigation:openMenu')
              }
              aria-expanded={mobileNavOpen}
              aria-controls="admin-navigation"
              onClick={() => setMobileNavOpen((open) => !open)}
            >
              {mobileNavOpen ? (
                <X className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Menu className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        <nav
          id="admin-navigation"
          aria-label={t('navigation:adminNavigation')}
          className={cn(
            'min-h-0 gap-1 p-3 lg:flex-1 lg:overflow-x-hidden lg:overflow-y-auto',
            mobileNavOpen
              ? 'flex max-h-[60vh] flex-col overflow-y-auto'
              : 'hidden',
            'lg:flex lg:flex-col'
          )}
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onMouseEnter={() => prefetchRoute(item.to)}
                onFocus={() => prefetchRoute(item.to)}
                onClick={() => setMobileNavOpen(false)}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-2.5 rounded-md px-3 py-2 text-xs font-medium whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D] focus-visible:ring-offset-2 sm:text-sm',
                    isActive
                      ? 'bg-[#174B3A] text-white'
                      : 'text-[#4B5A52] hover:bg-[#F1F6F2] hover:text-[#174B3A]',
                    item.to === '/admin/settings' && 'lg:hidden'
                  )
                }
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="p-3 border-t border-[#DDE7E0] hidden lg:flex lg:flex-col gap-2">
          <Link to="/" className="text-xs font-semibold text-[#174B3A] hover:underline">
            ← {t('navigation:home')}
          </Link>
          <NavLink
            to="/admin/settings"
            onMouseEnter={() => prefetchRoute('/admin/settings')}
            onFocus={() => prefetchRoute('/admin/settings')}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D] focus-visible:ring-offset-2',
                isActive
                  ? 'bg-[#174B3A] text-white'
                  : 'text-[#4B5A52] hover:bg-[#F1F6F2] hover:text-[#174B3A]'
              )
            }
          >
            <Settings className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{t('dashboard:admin.nav.settings')}</span>
          </NavLink>
          <Button
            variant="outline"
            size="sm"
            onClick={() => void handleSignOut()}
            className="justify-start"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            <span>{t('dashboard:admin.signOut')}</span>
          </Button>
        </div>
      </aside>

      <div className="min-w-0 flex flex-col lg:ml-64">
        <header className="h-16 bg-white border-b border-[#DDE7E0] px-4 sm:px-8 flex items-center justify-between gap-4">
          <div className="text-sm font-medium text-[#4B5A52] truncate">
            {adminUser?.name} ({adminUser?.email})
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <LanguageSwitcher />
            <Button
              variant="outline"
              size="sm"
              className="lg:hidden"
              onClick={() => void handleSignOut()}
            >
              {t('dashboard:admin.signOut')}
            </Button>
          </div>
        </header>

        <main id="main-content" tabIndex={-1} className="flex-1 p-4 outline-none sm:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
