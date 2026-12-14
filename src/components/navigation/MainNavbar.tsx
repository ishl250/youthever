import { Link, NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Menu } from 'lucide-react';
import { Button } from '@/src/components/ui/button';
import { LanguageSwitcher } from './LanguageSwitcher';
import { cn } from '@/src/lib/utils';
import { prefetchRoute } from '@/src/app/routePrefetch';

interface MainNavbarProps {
  onOpenMobileMenu: () => void;
}

export function MainNavbar({ onOpenMobileMenu }: MainNavbarProps) {
  const { t, i18n } = useTranslation('navigation');
  const isLongLocale = i18n.resolvedLanguage === 'rw';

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
    <header className="sticky top-0 z-40 w-full bg-[#174B3A] px-3 py-3 sm:px-4">
      <div className="mx-auto flex h-16 w-full max-w-[84rem] items-center justify-between gap-2 rounded-full bg-white pl-4 pr-2 shadow-[0_12px_32px_rgba(0,0,0,0.18)] sm:pl-6 sm:pr-3">
        {/* Brand */}
        <Link
          to="/"
          onMouseEnter={() => prefetchRoute('/')}
          onFocus={() => prefetchRoute('/')}
          className="inline-flex min-w-0 shrink-0 items-center gap-2.5 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2BC46F] lg:flex-none"
        >
          <img
            src="/yetf-logo.svg"
            alt=""
            aria-hidden="true"
            className="h-[34px] w-[34px] shrink-0 rounded-lg"
          />
          <span className="hidden truncate font-display text-base font-semibold tracking-tight text-[#0B100D] sm:inline sm:text-lg">
            Youth Ever Taskforce
          </span>
          <span className="truncate font-display text-sm font-semibold tracking-tight text-[#0B100D] sm:hidden">
            Youth Ever
          </span>
        </Link>

        {/* Centered pill navigation */}
        <nav
          aria-label={t('primaryNavigation')}
          className="hidden flex-1 items-center justify-center gap-0 xl:flex"
        >
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onMouseEnter={() => prefetchRoute(item.to)}
              onFocus={() => prefetchRoute(item.to)}
              className={({ isActive }) =>
                cn(
                  'whitespace-nowrap rounded-full py-2 font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D] focus-visible:ring-offset-2',
                  isLongLocale ? 'px-1 text-[11px]' : 'px-2 text-[13px]',
                  isActive
                    ? 'bg-[#E3EFE7] font-semibold text-[#174B3A]'
                    : 'text-[#4B5A52] hover:bg-[#F1F6F2] hover:text-[#174B3A]'
                )
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Language + CTA + mobile trigger */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
          <LanguageSwitcher />
          <Button asChild variant="accent" size="sm" className="hidden h-10 sm:inline-flex">
            <Link to="/member?mode=register">{t('becomeMember')}</Link>
          </Button>
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label={t('openMenu')}
            aria-haspopup="dialog"
            aria-controls="mobile-navigation"
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-[#174B3A] text-white transition-colors hover:bg-[#0E3628] xl:hidden"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </header>
  );
}
