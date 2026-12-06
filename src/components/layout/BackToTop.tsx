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
      className="fixed bottom-5 right-5 z-30 inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-[#174B3A] text-white shadow-lg transition-colors hover:bg-[#3DDC84] hover:text-[#0B100D]"
    >
      <ArrowUp className="h-4 w-4" />
    </button>
  );
}
