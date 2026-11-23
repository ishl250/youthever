import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ArrowUp } from 'lucide-react';

export function BackToTop() {
  const { t } = useTranslation('common');
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 420);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (!visible) return null;

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      aria-label={t('backToTop')}
      className="fixed bottom-5 right-5 z-30 h-11 w-11 inline-flex items-center justify-center rounded-md bg-[#174B3A] text-white border border-white/20 shadow-md hover:bg-[#103529] transition-colors cursor-pointer"
    >
      <ArrowUp className="h-4 w-4" />
    </button>
  );
}
