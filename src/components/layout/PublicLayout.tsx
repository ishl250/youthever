import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AnnouncementBar } from '@/src/components/navigation/AnnouncementBar';
import { MainNavbar } from '@/src/components/navigation/MainNavbar';
import { MobileNavbar } from '@/src/components/navigation/MobileNavbar';
import { Footer } from './Footer';
import { BackToTop } from './BackToTop';
import { CookieConsent } from './CookieConsent';
import { InstallPrompt } from './InstallPrompt';
import { usePublicBootstrap } from '@/src/hooks/useFoundationData';

export function PublicLayout({ children }: { children: React.ReactNode }) {
  const { t } = useTranslation('navigation');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { data } = usePublicBootstrap();

  return (
    <div className="flex min-h-screen flex-col bg-white text-[#0B100D]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:bg-[#174B3A] focus:px-4 focus:py-2 focus:text-white focus:text-sm"
      >
        {t('skipToContent')}
      </a>
      <AnnouncementBar announcement={data?.settings?.announcement} />
      <MainNavbar onOpenMobileMenu={() => setMobileMenuOpen(true)} />
      <MobileNavbar open={mobileMenuOpen} onClose={() => setMobileMenuOpen(false)} />
      <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
        {children}
      </main>
      <Footer />
      <BackToTop />
      <CookieConsent />
      <InstallPrompt />
    </div>
  );
}
