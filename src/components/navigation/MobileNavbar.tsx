import { Link, NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { X } from 'lucide-react';
import { Button } from '@/src/components/ui/button';
import { LanguageSwitcher } from './LanguageSwitcher';
import { cn } from '@/src/lib/utils';

interface MobileNavbarProps {
  open: boolean;
  onClose: () => void;
}

export function MobileNavbar({ open, onClose }: MobileNavbarProps) {
  const { t } = useTranslation('navigation');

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
    { to: '/application-status', label: t('applicationStatus') },
    { to: '/member', label: t('memberPortal') },
  ];

  return (
    <div
      className="fixed inset-0 z-50 xl:hidden"
      role="dialog"
      aria-modal="true"
      aria-label={t('openMenu')}
    >
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="fixed inset-y-0 right-0 flex w-full max-w-xs flex-col overflow-hidden rounded-l-[28px] bg-white shadow-2xl">
        <div className="flex h-20 items-center justify-between bg-[#174B3A] px-5 text-white">
          <Link to="/" onClick={onClose} className="inline-flex items-center gap-2.5">
            <img
              src="/yetf-logo.svg"
              alt=""
              aria-hidden="true"
              className="h-[30px] w-[30px] rounded-lg"
            />
            <span className="font-display text-sm font-semibold">Youth Ever Taskforce</span>
          </Link>
          <button
            type="button"
            onClick={onClose}
            aria-label={t('closeMenu')}
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-4 py-5">
          {links.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={onClose}
              className={({ isActive }) =>
                cn(
                  'block rounded-full px-4 py-2.5 text-sm font-medium transition-colors',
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
