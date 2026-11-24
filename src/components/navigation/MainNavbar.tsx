import { Link, NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Menu } from 'lucide-react';
import { Button } from '@/src/components/ui/button';
import { LanguageSwitcher } from './LanguageSwitcher';
import { cn } from '@/src/lib/utils';

interface MainNavbarProps {
  onOpenMobileMenu: () => void;
}

export function MainNavbar({ onOpenMobileMenu }: MainNavbarProps) {
  const { t } = useTranslation('navigation');

  const navItems = [
    { to: '/', label: t('home'), end: true },
    { to: '/about', label: t('about') },
    { to: '/what-we-do', label: t('whatWeDo') },
    { to: '/programs', label: t('programs') },
    { to: '/impact', label: t('impactNav') },
    { to: '/opportunities', label: t('opportunities') },
    { to: '/news', label: t('news') },
    { to: '/contact', label: t('contact') },
  ];

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#D8E2DC] bg-white/95 backdrop-blur-sm">
      <div className="mx-auto max-w-[1380px] px-3 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2 sm:gap-4 xl:gap-6">
        {/* Zone 1: Single-line institutional brand wordmark */}
        <Link
          to="/"
          className="inline-flex min-w-0 flex-1 items-center gap-2 sm:gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#174B3A] rounded-sm xl:flex-none"
        >
          <svg
            width="28"
            height="28"
            viewBox="0 0 32 32"
            fill="none"
            aria-hidden="true"
            className="shrink-0"
          >
            <rect width="32" height="32" rx="6" fill="#174B3A" />
            <path
              d="M9 10L16 18L23 10M16 18V24"
              stroke="#FFFFFF"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="16" cy="8.5" r="2" fill="#F28C28" />
          </svg>
          <span className="hidden truncate font-display text-base font-extrabold tracking-tight text-[#174B3A] sm:inline sm:text-lg">
            Youth Ever Taskforce
          </span>
          <span className="truncate font-display text-sm font-extrabold tracking-tight text-[#174B3A] sm:hidden">
            Youth Ever
          </span>
        </Link>

        {/* Zone 2: Clean single-line text navigation links */}
        <nav
          aria-label="Primary Navigation"
          className="hidden xl:flex items-center gap-4 2xl:gap-6 shrink-0"
        >
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                cn(
                  'text-[13px] font-medium whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors',
                  isActive
                    ? 'border-[#F28C28] text-[#174B3A] font-semibold'
                    : 'border-transparent text-[#4D5B56] hover:text-[#174B3A] hover:border-[#DCE9E1]'
                )
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Zone 3: Language Switcher + Primary CTA + Mobile drawer trigger */}
        <div className="flex shrink-0 items-center gap-1 sm:gap-2.5">
          <LanguageSwitcher />
          <Button asChild variant="accent" size="sm" className="hidden sm:inline-flex rounded-lg">
            <Link to="/get-involved">{t('becomeMember')}</Link>
          </Button>
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label={t('openMenu')}
            className="xl:hidden inline-flex items-center justify-center h-10 w-10 rounded-md border border-[#D8E2DC] text-[#222C29] hover:bg-[#DCE9E1]/50 cursor-pointer"
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </div>
    </header>
  );
}
