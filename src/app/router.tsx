import React, { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { PublicLayout } from '@/src/components/layout/PublicLayout';
import { AdminLayout } from '@/src/features/admin/AdminLayout';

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
const MemberPortalPage = lazy(() =>
  import('@/src/features/membership/MemberPortalPage').then((m) => ({ default: m.MemberPortalPage }))
);
const AdminLoginPage = lazy(() =>
  import('@/src/features/admin/AdminLoginPage').then((m) => ({ default: m.AdminLoginPage }))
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
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function RouteLoader() {
  return (
    <div
      className="min-h-[70vh] flex items-center justify-center bg-[#F7F8F4] p-8"
      role="status"
      aria-label="Loading Youth Ever Taskforce Foundation"
    >
      <div className="flex flex-col items-center text-center">
        <img
          src="/yetf-logo.svg"
          alt="Youth Ever Taskforce Foundation"
          className="h-14 w-14 object-contain rounded-lg shadow-md animate-pulse"
        />
        <p className="mt-5 font-display text-sm font-extrabold text-[#174B3A]">
          Empowering Youth. Protecting Potential.
        </p>
        <p className="mt-1 text-xs font-bold uppercase tracking-[0.16em] text-[#D97716]">
          Creating Impact.
        </p>
      </div>
    </div>
  );
}

function PublicRoute({ children }: { children: React.ReactNode }) {
  return <PublicLayout>{children}</PublicLayout>;
}

function AdminRoute({ children }: { children: React.ReactNode }) {
  return <AdminLayout>{children}</AdminLayout>;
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
          <Route path="/member" element={<PublicRoute><MemberPortalPage /></PublicRoute>} />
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
          <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
          <Route path="/admin/dashboard" element={<AdminRoute><AdminDashboardPage /></AdminRoute>} />
          <Route path="/admin/pages" element={<AdminRoute><AdminPagesManager /></AdminRoute>} />
          <Route path="/admin/programs" element={<AdminRoute><AdminProgramsManager /></AdminRoute>} />
          <Route path="/admin/projects" element={<AdminRoute><AdminProjectsManager /></AdminRoute>} />
          <Route path="/admin/news" element={<AdminRoute><AdminNewsManager /></AdminRoute>} />
          <Route
            path="/admin/opportunities"
            element={<AdminRoute><AdminOpportunitiesManager /></AdminRoute>}
          />
          <Route path="/admin/members" element={<AdminRoute><AdminMembersManager /></AdminRoute>} />
          <Route
            path="/admin/mentorship"
            element={<AdminRoute><AdminMentorshipInquiriesManager /></AdminRoute>}
          />
          <Route path="/admin/meetings" element={<AdminRoute><AdminMeetingsManager /></AdminRoute>} />
          <Route path="/admin/media" element={<AdminRoute><AdminMediaManager /></AdminRoute>} />
          <Route path="/admin/partners" element={<AdminRoute><AdminPartnersManager /></AdminRoute>} />
          <Route path="/admin/settings" element={<AdminRoute><AdminSettingsManager /></AdminRoute>} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
