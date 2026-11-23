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
    { to: '/member', label: t('memberPortal') },
  ];

  return (
    <div
      className="fixed inset-0 z-50 xl:hidden"
      role="dialog"
      aria-modal="true"
      aria-label={t('openMenu')}
    >
      <div className="fixed inset-0 bg-[#222C29]/50" onClick={onClose} />
      <div className="fixed inset-y-0 right-0 w-full max-w-xs bg-white border-l border-[#D8E2DC] flex flex-col">
        <div className="h-16 px-5 border-b border-[#D8E2DC] flex items-center justify-between">
          <span className="font-display font-bold text-[#174B3A]">Youth Ever Taskforce</span>
          <button
            type="button"
            onClick={onClose}
            aria-label={t('closeMenu')}
            className="h-10 w-10 inline-flex items-center justify-center rounded-md text-[#222C29] hover:bg-[#DCE9E1]/50 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-4 py-5 space-y-1">
          {links.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={onClose}
              className={({ isActive }) =>
                cn(
                  'block px-3.5 py-2.5 rounded-md text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-[#DCE9E1] text-[#174B3A] font-semibold'
                    : 'text-[#222C29] hover:bg-[#F7F8F4]'
                )
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="p-4 border-t border-[#D8E2DC] space-y-3 bg-[#F7F8F4]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#4D5B56]">Language / Ururimi</span>
            <LanguageSwitcher />
          </div>
          <Button asChild className="w-full" onClick={onClose}>
            <Link to="/get-involved">{t('becomeMember')}</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
