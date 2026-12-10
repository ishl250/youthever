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
        'inline-flex shrink-0 items-center rounded-full border border-[#E6EDE8] bg-[#F1F6F2] p-0.5',
        className
      )}
      role="group"
      aria-label={t('switchLanguage')}
    >
      <Globe className="ml-2 mr-1 hidden h-3.5 w-3.5 text-[#4B5A52] sm:block" aria-hidden="true" />
      <button
        type="button"
        onClick={() => setLanguage('en')}
        aria-label={t('languageNameEn')}
        aria-pressed={currentLang === 'en'}
        className={cn(
          'cursor-pointer whitespace-nowrap rounded-full px-1.5 py-1 text-xs font-semibold transition-colors sm:px-2.5',
          currentLang === 'en'
            ? 'bg-[#174B3A] text-white'
            : 'text-[#4B5A52] hover:text-[#174B3A]'
        )}
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => setLanguage('rw')}
        aria-label={t('languageNameRw')}
        aria-pressed={currentLang === 'rw'}
        className={cn(
          'cursor-pointer whitespace-nowrap rounded-full px-1.5 py-1 text-xs font-semibold transition-colors sm:px-2.5',
          currentLang === 'rw'
            ? 'bg-[#174B3A] text-white'
            : 'text-[#4B5A52] hover:text-[#174B3A]'
        )}
      >
        RW
      </button>
    </div>
  );
}
