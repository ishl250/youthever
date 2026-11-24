import { useTranslation } from 'react-i18next';
import { Globe } from 'lucide-react';
import { cn } from '@/src/lib/utils';

export function LanguageSwitcher({ className }: { className?: string }) {
  const { i18n, t } = useTranslation('common');
  const currentLang = i18n.language === 'rw' ? 'rw' : 'en';

  const setLanguage = (lang: 'en' | 'rw') => {
    if (lang !== currentLang) {
      void i18n.changeLanguage(lang);
    }
  };

  return (
    <div
      className={cn(
        'inline-flex items-center rounded-md border border-[#D8E2DC] bg-[#F7F8F4] p-0.5 shrink-0',
        className
      )}
      role="group"
      aria-label={t('switchLanguage')}
    >
      <Globe className="h-3.5 w-3.5 text-[#4D5B56] ml-2 mr-1 hidden sm:block" aria-hidden="true" />
      <button
        type="button"
        onClick={() => setLanguage('en')}
        aria-pressed={currentLang === 'en'}
        className={cn(
          'px-1.5 py-1 text-xs font-semibold rounded transition-colors cursor-pointer whitespace-nowrap sm:px-2.5',
          currentLang === 'en'
            ? 'bg-[#174B3A] text-white'
            : 'text-[#4D5B56] hover:text-[#174B3A]'
        )}
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => setLanguage('rw')}
        aria-pressed={currentLang === 'rw'}
        className={cn(
          'px-1.5 py-1 text-xs font-semibold rounded transition-colors cursor-pointer whitespace-nowrap sm:px-2.5',
          currentLang === 'rw'
            ? 'bg-[#174B3A] text-white'
            : 'text-[#4D5B56] hover:text-[#174B3A]'
        )}
      >
        RW
      </button>
    </div>
  );
}
