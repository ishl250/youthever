import React, { Suspense, lazy, useLayoutEffect, useRef } from 'react';
import {
  BrowserRouter,
  Link,
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigationType,
} from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { PublicLayout } from '@/src/components/layout/PublicLayout';
import { AdminLayout } from '@/src/features/admin/AdminLayout';
import { PageLoader } from '@/src/components/ui/PageLoader';
import { useAuth } from '@/src/app/authContext';
import type { AdminPermission } from '@/src/types/foundation';
import { ShieldAlert } from 'lucide-react';

const HomePage = lazy(() => import('@/src/pages/HomePage').then((m) => ({ default: m.HomePage })));
const AboutPage = lazy(() => import('@/src/pages/AboutPage').then((m) => ({ default: m.AboutPage })));
const WhatWeDoPage = lazy(() =>
  import('@/src/pages/WhatWeDoPage').then((m) => ({ default: m.WhatWeDoPage }))
);
const PillarDetailPage = lazy(() =>
  import('@/src/pages/PillarDetailPage').then((m) => ({ default: m.PillarDetailPage }))
);
const ProgramsPage = lazy(() =>
  import('@/src/pages/ProgramsPage').then((m) => ({ default: m.ProgramsPage }))
);
const ProgramDetailPage = lazy(() =>
  import('@/src/pages/ProgramDetailPage').then((m) => ({ default: m.ProgramDetailPage }))
);
const ImpactPage = lazy(() =>
  import('@/src/pages/ImpactPage').then((m) => ({ default: m.ImpactPage }))
);
const GalleryPage = lazy(() =>
  import('@/src/pages/GalleryPage').then((m) => ({ default: m.GalleryPage }))
);
const OpportunitiesPage = lazy(() =>
  import('@/src/pages/OpportunitiesPage').then((m) => ({ default: m.OpportunitiesPage }))
);
const OpportunityDetailPage = lazy(() =>
  import('@/src/pages/OpportunityDetailPage').then((m) => ({ default: m.OpportunityDetailPage }))
);
const NewsPage = lazy(() => import('@/src/pages/NewsPage').then((m) => ({ default: m.NewsPage })));
const NewsDetailPage = lazy(() =>
  import('@/src/pages/NewsDetailPage').then((m) => ({ default: m.NewsDetailPage }))
);
const GetInvolvedPage = lazy(() =>
  import('@/src/pages/GetInvolvedPage').then((m) => ({ default: m.GetInvolvedPage }))
);
const ContactPage = lazy(() =>
  import('@/src/pages/ContactPage').then((m) => ({ default: m.ContactPage }))
);
const AttendancePage = lazy(() =>
  import('@/src/pages/AttendancePage').then((m) => ({ default: m.AttendancePage }))
);
const LegalPage = lazy(() =>
  import('@/src/pages/LegalPage').then((m) => ({ default: m.LegalPage }))
);
const NotFoundPage = lazy(() =>
  import('@/src/pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage }))
);
const MemberPortalPage = lazy(() =>
  import('@/src/features/membership/MemberPortalPage').then((m) => ({ default: m.MemberPortalPage }))
);
const AdminLoginPage = lazy(() =>
  import('@/src/features/admin/AdminLoginPage').then((m) => ({ default: m.AdminLoginPage }))
);
const AdminRegisterPage = lazy(() =>
  import('@/src/features/admin/AdminRegisterPage').then((m) => ({ default: m.AdminRegisterPage }))
);
const AdminDashboardPage = lazy(() =>
  import('@/src/features/admin/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage }))
);
const AdminPagesManager = lazy(() =>
  import('@/src/features/admin/AdminContentManagers').then((m) => ({ default: m.AdminPagesManager }))
);
const AdminProgramsManager = lazy(() =>
  import('@/src/features/admin/AdminContentManagers').then((m) => ({ default: m.AdminProgramsManager }))
);
const AdminProjectsManager = lazy(() =>
  import('@/src/features/admin/AdminContentManagers').then((m) => ({ default: m.AdminProjectsManager }))
);
const AdminNewsManager = lazy(() =>
  import('@/src/features/admin/AdminContentManagers').then((m) => ({ default: m.AdminNewsManager }))
);
const AdminOpportunitiesManager = lazy(() =>
  import('@/src/features/admin/AdminContentManagers').then((m) => ({
    default: m.AdminOpportunitiesManager,
  }))
);
const AdminMembersManager = lazy(() =>
  import('@/src/features/admin/AdminOperationsManagers').then((m) => ({
    default: m.AdminMembersManager,
  }))
);
const AdminTeamManager = lazy(() =>
  import('@/src/features/admin/AdminOperationsManagers').then((m) => ({
    default: m.AdminTeamManager,
  }))
);
const AdminMentorshipInquiriesManager = lazy(() =>
  import('@/src/features/admin/AdminOperationsManagers').then((m) => ({
    default: m.AdminMentorshipInquiriesManager,
  }))
);
const AdminMeetingsManager = lazy(() =>
  import('@/src/features/admin/AdminMeetingsManager').then((m) => ({
    default: m.AdminMeetingsManager,
  }))
);
const AdminMediaManager = lazy(() =>
  import('@/src/features/admin/AdminOperationsManagers').then((m) => ({
    default: m.AdminMediaManager,
  }))
);
const AdminPartnersManager = lazy(() =>
  import('@/src/features/admin/AdminOperationsManagers').then((m) => ({
    default: m.AdminPartnersManager,
  }))
);
const AdminSettingsManager = lazy(() =>
  import('@/src/features/admin/AdminOperationsManagers').then((m) => ({
    default: m.AdminSettingsManager,
  }))
);

function ScrollToTopOnNavigate() {
  const { pathname, hash } = useLocation();
  const navigationType = useNavigationType();
  const firstRender = useRef(true);

  useLayoutEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    if (navigationType === 'POP') return;

    if (hash) {
      let targetId = hash.slice(1);
      try {
        targetId = decodeURIComponent(targetId);
      } catch (error) {
        if (!(error instanceof URIError)) throw error;
      }
      const target = document.getElementById(targetId);
      if (target instanceof HTMLElement) {
        if (!target.hasAttribute('tabindex') && target.tabIndex < 0) {
          target.tabIndex = -1;
        }
        target.scrollIntoView();
        target.focus({ preventScroll: true });
        return;
      }
    }

    window.scrollTo(0, 0);
    const main =
      document.getElementById('main-content') ??
      document.querySelector<HTMLElement>('main');
    main?.focus({ preventScroll: true });
  }, [pathname, hash, navigationType]);

  return null;
}

function RouteLoader() {
  return (
    <PageLoader
      label="Empowering Youth. Protecting Potential."
      detail="Creating impact across Rwanda"
    />
  );
}

function PublicRoute({ children }: { children: React.ReactNode }) {
  return <PublicLayout>{children}</PublicLayout>;
}

function AdminPermissionGate({
  permission,
  children,
}: {
  permission?: AdminPermission;
  children: React.ReactNode;
}) {
  const { adminRestoring, canAdmin } = useAuth();
  if (adminRestoring) {
    return <PageLoader label="Loading administrator workspace" detail="Restoring your secure session" />;
  }
  if (permission && !canAdmin(permission)) {
    return (
      <div className="mx-auto flex min-h-[50vh] max-w-lg flex-col items-center justify-center rounded-2xl border border-[#DDE7E0] bg-white p-8 text-center">
        <ShieldAlert className="h-10 w-10 text-[#15803D]" aria-hidden="true" />
        <h1 className="mt-4 font-display text-xl font-extrabold text-[#0B100D]">Access restricted</h1>
        <p className="mt-2 text-sm text-[#4B5A52]">
          Your role does not include this permission. Ask a primary administrator to update your role.
        </p>
        <Link
          to="/admin/dashboard"
          className="mt-5 inline-flex h-10 items-center justify-center rounded-xl bg-[#174B3A] px-5 text-sm font-semibold text-white"
        >
          Back to dashboard
        </Link>
      </div>
    );
  }
  return <>{children}</>;
}

function AdminRoute({
  children,
  permission,
}: {
  children: React.ReactNode;
  permission?: AdminPermission;
}) {
  return (
    <AdminLayout>
      <AdminPermissionGate permission={permission}>{children}</AdminPermissionGate>
    </AdminLayout>
  );
}

export function AppRouter() {
  return (
    <BrowserRouter>
      <ScrollToTopOnNavigate />
      <Suspense fallback={<RouteLoader />}>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<PublicRoute><HomePage /></PublicRoute>} />
          <Route path="/about" element={<PublicRoute><AboutPage /></PublicRoute>} />
          <Route path="/what-we-do" element={<PublicRoute><WhatWeDoPage /></PublicRoute>} />
          <Route
            path="/what-we-do/youth-database"
            element={<PublicRoute><PillarDetailPage forcedPillarId="youth-database" /></PublicRoute>}
          />
          <Route
            path="/what-we-do/youth-development"
            element={<PublicRoute><PillarDetailPage forcedPillarId="youth-development" /></PublicRoute>}
          />
          <Route
            path="/what-we-do/leadership"
            element={<PublicRoute><PillarDetailPage forcedPillarId="leadership" /></PublicRoute>}
          />
          <Route
            path="/what-we-do/investment"
            element={<PublicRoute><PillarDetailPage forcedPillarId="investment" /></PublicRoute>}
          />
          <Route
            path="/what-we-do/achievements"
            element={<PublicRoute><PillarDetailPage forcedPillarId="achievements" /></PublicRoute>}
          />
          <Route path="/programs" element={<PublicRoute><ProgramsPage /></PublicRoute>} />
          <Route path="/programs/:slug" element={<PublicRoute><ProgramDetailPage /></PublicRoute>} />
          <Route path="/impact" element={<PublicRoute><ImpactPage /></PublicRoute>} />
          <Route path="/gallery" element={<PublicRoute><GalleryPage /></PublicRoute>} />
          <Route path="/opportunities" element={<PublicRoute><OpportunitiesPage /></PublicRoute>} />
          <Route path="/opportunities/:slug" element={<PublicRoute><OpportunityDetailPage /></PublicRoute>} />
          <Route path="/news" element={<PublicRoute><NewsPage /></PublicRoute>} />
          <Route path="/news/:slug" element={<PublicRoute><NewsDetailPage /></PublicRoute>} />
          <Route path="/get-involved" element={<PublicRoute><GetInvolvedPage /></PublicRoute>} />
          <Route path="/member" element={<MemberPortalPage />} />
          <Route path="/contact" element={<PublicRoute><ContactPage /></PublicRoute>} />
          <Route path="/attendance" element={<PublicRoute><AttendancePage /></PublicRoute>} />
          <Route path="/privacy-policy" element={<PublicRoute><LegalPage type="privacy" /></PublicRoute>} />
          <Route path="/terms-of-use" element={<PublicRoute><LegalPage type="terms" /></PublicRoute>} />
          <Route
            path="/data-protection"
            element={<PublicRoute><LegalPage type="data-protection" /></PublicRoute>}
          />

          {/* Admin CMS Routes */}
          <Route path="/admin/login" element={<AdminLoginPage />} />
          <Route path="/admin/register" element={<AdminRegisterPage />} />
          <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
          <Route path="/admin/dashboard" element={<AdminRoute permission="dashboard.view"><AdminDashboardPage /></AdminRoute>} />
          <Route path="/admin/pages" element={<AdminRoute permission="content.pages"><AdminPagesManager /></AdminRoute>} />
          <Route path="/admin/team" element={<AdminRoute permission="content.pages"><AdminTeamManager /></AdminRoute>} />
          <Route path="/admin/programs" element={<AdminRoute permission="content.programs"><AdminProgramsManager /></AdminRoute>} />
          <Route path="/admin/projects" element={<AdminRoute permission="content.projects"><AdminProjectsManager /></AdminRoute>} />
          <Route path="/admin/news" element={<AdminRoute permission="content.news"><AdminNewsManager /></AdminRoute>} />
          <Route
            path="/admin/opportunities"
            element={<AdminRoute permission="content.opportunities"><AdminOpportunitiesManager /></AdminRoute>}
          />
          <Route path="/admin/members" element={<AdminRoute permission="members.manage"><AdminMembersManager /></AdminRoute>} />
          <Route
            path="/admin/mentorship"
            element={<AdminRoute permission="inquiries.manage"><AdminMentorshipInquiriesManager /></AdminRoute>}
          />
          <Route path="/admin/meetings" element={<AdminRoute permission="meetings.manage"><AdminMeetingsManager /></AdminRoute>} />
          <Route path="/admin/media" element={<AdminRoute permission="media.manage"><AdminMediaManager /></AdminRoute>} />
          <Route path="/admin/partners" element={<AdminRoute permission="partners.manage"><AdminPartnersManager /></AdminRoute>} />
          <Route path="/admin/settings" element={<AdminRoute permission="settings.manage"><AdminSettingsManager /></AdminRoute>} />

          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
