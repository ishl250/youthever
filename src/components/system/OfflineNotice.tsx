import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CheckCircle2, RefreshCw } from 'lucide-react';
import { SystemStatePage } from './SystemStatePage';
import { useNetworkStatus } from '@/src/hooks/useNetworkStatus';

export function OfflineNotice() {
  const { t } = useTranslation('common');
  const online = useNetworkStatus();
  const [wasOffline, setWasOffline] = useState(false);
  const [restored, setRestored] = useState(false);

  useEffect(() => {
    if (!online) {
      setWasOffline(true);
      setRestored(false);
      return;
    }

    if (wasOffline) {
      setRestored(true);
      const timer = window.setTimeout(() => {
        setRestored(false);
        setWasOffline(false);
      }, 3200);
      return () => window.clearTimeout(timer);
    }
  }, [online, wasOffline]);

  if (!online) {
    return (
      <SystemStatePage
        variant="offline"
        overlay
        kicker={t('systemPages.offline.kicker')}
        title={t('systemPages.offline.title')}
        description={t('systemPages.offline.description')}
        tips={[
          t('systemPages.offline.tip1'),
          t('systemPages.offline.tip2'),
          t('systemPages.offline.tip3'),
        ]}
        actions={[
          {
            label: t('systemPages.offline.retry'),
            variant: 'accent',
            icon: RefreshCw,
            onClick: () => window.location.reload(),
          },
        ]}
      />
    );
  }

  if (!restored) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 left-1/2 z-[190] flex w-[calc(100%-2rem)] max-w-md -translate-x-1/2 items-start gap-3 rounded-2xl border border-[#CDE9D8] bg-white/95 p-4 shadow-[0_20px_60px_-30px_rgba(23,75,58,0.55)] backdrop-blur"
    >
      <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#E8F6ED] text-[#15803D]">
        <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <div className="text-sm font-extrabold text-[#0B100D]">
          {t('systemPages.offline.restoredTitle')}
        </div>
        <div className="mt-0.5 text-xs leading-5 text-[#4B5A52]">
          {t('systemPages.offline.restoredDescription')}
        </div>
      </div>
    </div>
  );
}
