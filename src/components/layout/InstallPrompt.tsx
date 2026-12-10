import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { usePwaInstall } from '@/src/hooks/usePwaInstall';

const INSTALL_SEEN_KEY = 'yetf-install-prompt-seen';

function readStorage(key: string) {
  try {
    return window.localStorage.getItem(key);
  } catch (error) {
    console.error('Unable to read PWA installation state.', error);
    return null;
  }
}

function writeStorage(key: string, value: string) {
  try {
    window.localStorage.setItem(key, value);
  } catch (error) {
    console.error('Unable to save PWA installation state.', error);
  }
}

export function InstallPrompt() {
  const { t } = useTranslation('common');
  const { canInstall, isInstalled, install } = usePwaInstall();

  useEffect(() => {
    if (!canInstall || isInstalled) return;
    if (readStorage(INSTALL_SEEN_KEY) === 'true') return;

    let toastId: string | number | undefined;
    const timer = window.setTimeout(() => {
      writeStorage(INSTALL_SEEN_KEY, 'true');
      toastId = toast(t('installPrompt.title'), {
        icon: <img src="/yetf-logo.svg" alt="" className="h-8 w-8 rounded-md" />,
        description: t('installPrompt.description'),
        duration: 12000,
        action: {
          label: t('installPrompt.action'),
          onClick: () => {
            void (async () => {
              const outcome = await install();
              if (outcome === 'accepted') {
                writeStorage(INSTALL_SEEN_KEY, 'true');
              } else if (outcome === 'unavailable') {
                toast.info(t('installPrompt.instructions'));
              } else if (outcome === 'failed') {
                toast.error(t('installPrompt.failure'));
              }
            })();
          },
        },
      });
    }, 1500);

    return () => {
      window.clearTimeout(timer);
      if (toastId !== undefined) toast.dismiss(toastId);
    };
  }, [canInstall, install, isInstalled, t]);

  return null;
}
