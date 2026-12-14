type RouteLoader = () => Promise<unknown>;

const routeLoaders: Record<string, RouteLoader> = {
  '/': () => import('../pages/HomePage'),
  '/about': () => import('../pages/AboutPage'),
  '/what-we-do': () => import('../pages/WhatWeDoPage'),
  '/programs': () => import('../pages/ProgramsPage'),
  '/impact': () => import('../pages/ImpactPage'),
  '/gallery': () => import('../pages/GalleryPage'),
  '/opportunities': () => import('../pages/OpportunitiesPage'),
  '/news': () => import('../pages/NewsPage'),
  '/get-involved': () => import('../pages/GetInvolvedPage'),
  '/contact': () => import('../pages/ContactPage'),
  '/member': () => import('../features/membership/MemberPortalPage'),
  '/admin/dashboard': () => import('../features/admin/AdminDashboardPage'),
  '/admin/pages': () => import('../features/admin/AdminContentManagers'),
  '/admin/team': () => import('../features/admin/AdminOperationsManagers'),
  '/admin/programs': () => import('../features/admin/AdminContentManagers'),
  '/admin/projects': () => import('../features/admin/AdminContentManagers'),
  '/admin/news': () => import('../features/admin/AdminContentManagers'),
  '/admin/opportunities': () => import('../features/admin/AdminContentManagers'),
  '/admin/members': () => import('../features/admin/AdminOperationsManagers'),
  '/admin/mentorship': () => import('../features/admin/AdminOperationsManagers'),
  '/admin/meetings': () => import('../features/admin/AdminMeetingsManager'),
  '/admin/media': () => import('../features/admin/AdminOperationsManagers'),
  '/admin/partners': () => import('../features/admin/AdminOperationsManagers'),
  '/admin/settings': () => import('../features/admin/AdminOperationsManagers'),
};

const pendingPreloads = new Map<string, Promise<void>>();

export function prefetchRoute(to: string): void {
  const path = to.split(/[?#]/, 1)[0];
  const route = path.startsWith('/programs/')
    ? '/programs/:slug'
    : path.startsWith('/opportunities/')
      ? '/opportunities/:slug'
      : path.startsWith('/news/')
        ? '/news/:slug'
        : path.startsWith('/what-we-do/')
          ? '/what-we-do/:pillar'
          : path;
  const loader =
    routeLoaders[route] ||
    (route === '/programs/:slug'
      ? () => import('../pages/ProgramDetailPage')
      : route === '/opportunities/:slug'
        ? () => import('../pages/OpportunityDetailPage')
        : route === '/news/:slug'
          ? () => import('../pages/NewsDetailPage')
          : route === '/what-we-do/:pillar'
            ? () => import('../pages/PillarDetailPage')
            : undefined);

  if (!loader || pendingPreloads.has(route)) return;

  const preload = loader()
    .then(() => undefined)
    .catch((error: unknown) => {
      pendingPreloads.delete(route);
      console.warn(`Could not prefetch route "${route}".`, error);
    });
  pendingPreloads.set(route, preload);
}
