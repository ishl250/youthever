import React from 'react';
import { Link, NavLink, Navigate } from 'react-router-dom';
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
  Newspaper,
  Settings,
  Users,
} from 'lucide-react';
import { Button } from '@/src/components/ui/button';
import { LanguageSwitcher } from '@/src/components/navigation/LanguageSwitcher';
import { useAuth } from '@/src/app/authContext';
import { adminApi } from '@/src/services/api';
import { cn } from '@/src/lib/utils';

export function AdminLayout({ children }: { children: React.ReactNode }) {
  const { t } = useTranslation(['dashboard', 'navigation']);
  const { adminToken, adminUser, adminRestoring, setAdminSession } = useAuth();

  if (adminRestoring) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-[#F7F8F4]">
        <p className="text-sm text-[#4D5B56]">{t('common:loading')}</p>
      </div>
    );
  }

  if (!adminToken) {
    return <Navigate to="/admin/login" replace />;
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

  const navItems = [
    { to: '/admin/dashboard', label: t('dashboard:admin.nav.dashboard'), icon: LayoutDashboard },
    { to: '/admin/pages', label: t('dashboard:admin.nav.pages'), icon: FileText },
    { to: '/admin/programs', label: t('dashboard:admin.nav.programs'), icon: GraduationCap },
    { to: '/admin/projects', label: t('dashboard:admin.nav.projects'), icon: FolderKanban },
    { to: '/admin/news', label: t('dashboard:admin.nav.news'), icon: Newspaper },
    { to: '/admin/opportunities', label: t('dashboard:admin.nav.opportunities'), icon: BriefcaseBusiness },
    { to: '/admin/members', label: t('dashboard:admin.nav.members'), icon: Users },
    { to: '/admin/mentorship', label: t('dashboard:admin.nav.mentorship'), icon: MessageSquare },
    { to: '/admin/meetings', label: t('dashboard:admin.nav.meetings'), icon: CalendarCheck },
    { to: '/admin/media', label: t('dashboard:admin.nav.media'), icon: ImageIcon },
    { to: '/admin/partners', label: t('dashboard:admin.nav.partners'), icon: Handshake },
    { to: '/admin/settings', label: t('dashboard:admin.nav.settings'), icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-[#F7F8F4] flex flex-col lg:flex-row">
      <aside className="w-full lg:w-64 bg-white border-b lg:border-b-0 lg:border-r border-[#D8E2DC] shrink-0 flex flex-col">
        <div className="h-16 px-5 border-b border-[#D8E2DC] flex items-center justify-between">
          <Link to="/admin/dashboard" className="font-display font-bold text-[#174B3A] text-base">
            {t('dashboard:admin.brandLabel')}
          </Link>
          <span className="text-xs font-medium text-[#4D5B56]">{adminUser?.role}</span>
        </div>

        <nav
          aria-label="Administration Navigation"
          className="flex-1 overflow-x-auto lg:overflow-y-auto p-3 flex lg:flex-col gap-1"
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-2.5 px-3 py-2 rounded-md text-xs sm:text-sm font-medium whitespace-nowrap transition-colors',
                    isActive
                      ? 'bg-[#174B3A] text-white'
                      : 'text-[#4D5B56] hover:bg-[#ECF3EE] hover:text-[#174B3A]'
                  )
                }
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="p-4 border-t border-[#D8E2DC] hidden lg:flex flex-col gap-2">
          <Link to="/" className="text-xs font-semibold text-[#174B3A] hover:underline">
            ← {t('navigation:home')}
          </Link>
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

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="h-16 bg-white border-b border-[#D8E2DC] px-4 sm:px-8 flex items-center justify-between gap-4">
          <div className="text-sm font-medium text-[#4D5B56] truncate">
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

        <main className="flex-1 p-4 sm:p-8">{children}</main>
      </div>
    </div>
  );
}
