import { useEffect, useRef } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { X } from 'lucide-react';
import { Button } from '@/src/components/ui/button';
import { LanguageSwitcher } from './LanguageSwitcher';
import { cn } from '@/src/lib/utils';
import { prefetchRoute } from '@/src/app/routePrefetch';

interface MobileNavbarProps {
  open: boolean;
  onClose: () => void;
}

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function MobileNavbar({ open, onClose }: MobileNavbarProps) {
  const { t } = useTranslation('navigation');
  const panelRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;

    const previouslyFocused = document.activeElement as HTMLElement | null;
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const focusTimer = window.setTimeout(() => closeButtonRef.current?.focus(), 0);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== 'Tab') return;

      const container = panelRef.current;
      if (!container) return;
      const focusable = Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR));
      if (focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = originalOverflow;
      window.clearTimeout(focusTimer);
      previouslyFocused?.focus?.({ preventScroll: true });
    };
  }, [open, onClose]);

  if (!open) return null;

  const links = [
    { to: '/', label: t('home'), end: true },
    { to: '/about', label: t('about') },
    { to: '/what-we-do', label: t('whatWeDo') },
    { to: '/programs', label: t('programs') },
    { to: '/impact', label: t('impact') },
    { to: '/opportunities', label: t('opportunities') },
    { to: '/news', label: t('news') },
    { to: '/gallery', label: t('gallery') },
    { to: '/get-involved', label: t('getInvolved') },
    { to: '/contact', label: t('contact') },
    { to: '/member', label: t('memberPortal') },
  ];

  return (
    <div
      id="mobile-navigation"
      className="fixed inset-0 z-50 xl:hidden"
      role="dialog"
      aria-modal="true"
      aria-label={t('mobileMenu')}
    >
      <div
        aria-hidden="true"
        className="fixed inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />
      <div
        ref={panelRef}
        className="fixed inset-y-0 right-0 flex w-full max-w-xs flex-col overflow-hidden rounded-l-[28px] bg-white shadow-2xl"
      >
        <div className="flex h-20 items-center justify-between bg-[#174B3A] px-5 text-white">
          <Link
            to="/"
            onMouseEnter={() => prefetchRoute('/')}
            onFocus={() => prefetchRoute('/')}
            onClick={onClose}
            className="inline-flex items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D] focus-visible:ring-offset-2"
          >
            <img
              src="/yetf-logo.svg"
              alt=""
              aria-hidden="true"
              className="h-[30px] w-[30px] rounded-lg"
            />
            <span className="font-display text-sm font-semibold">Youth Ever Taskforce</span>
          </Link>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label={t('closeMenu')}
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <nav aria-label={t('primaryNavigation')} className="flex-1 space-y-1 overflow-y-auto px-4 py-5">
          {links.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onMouseEnter={() => prefetchRoute(item.to)}
              onFocus={() => prefetchRoute(item.to)}
              onClick={onClose}
              className={({ isActive }) =>
                cn(
                  'block rounded-full px-4 py-2.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#15803D] focus-visible:ring-offset-2',
                  isActive
                    ? 'bg-[#E3EFE7] font-semibold text-[#174B3A]'
                    : 'text-[#0B100D] hover:bg-[#F1F6F2]'
                )
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="space-y-3 border-t border-[#E6EDE8] bg-[#F7FAF8] p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#4B5A52]">Language / Ururimi</span>
            <LanguageSwitcher />
          </div>
          <Button asChild variant="accent" className="w-full" onClick={onClose}>
            <Link to="/member?mode=register">{t('becomeMember')}</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
