import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Button } from '@/src/components/ui/button';

const COOKIE_CONSENT_KEY = 'yetf_cookie_ack';

export function CookieConsent() {
  const { t } = useTranslation('common');
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        if (!window.localStorage.getItem(COOKIE_CONSENT_KEY)) {
          setVisible(true);
        }
      } catch {
        setVisible(false);
      }
    }, 10500); // Respects >= 10s dwell rule (no immediate arrival popup)
    return () => window.clearTimeout(timer);
  }, []);

  const acknowledge = () => {
    try {
      window.localStorage.setItem(COOKIE_CONSENT_KEY, '1');
    } catch {
      // ignore
    }
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <aside
      aria-label={t('cookieTitle')}
      className="fixed bottom-3 left-3 right-3 z-40 rounded-[24px] border border-[#E6EDE8] bg-white p-3.5 shadow-xl sm:bottom-6 sm:left-auto sm:right-6 sm:max-w-sm sm:p-4"
    >
      <h2 className="font-display text-sm font-bold text-[#0B100D] mb-1">{t('cookieTitle')}</h2>
      <p className="text-xs leading-relaxed text-[#4B5A52] mb-3">{t('cookieText')}</p>
      <div className="flex items-center gap-3">
        <Button size="sm" onClick={acknowledge}>
          {t('cookieAccept')}
        </Button>
        <Link
          to="/privacy-policy"
          className="text-xs font-semibold text-[#174B3A] hover:underline"
        >
          {t('cookiePolicyLink')}
        </Link>
      </div>
    </aside>
  );
}
