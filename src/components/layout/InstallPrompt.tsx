import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

const INSTALL_SEEN_KEY = 'yetf-install-prompt-seen';
const INSTALLED_KEY = 'yetf-app-installed';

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
  const deferredPrompt = useRef<BeforeInstallPromptEvent | null>(null);

  useEffect(() => {
    const standalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (navigator as Navigator & { standalone?: boolean }).standalone === true;

    if (standalone) {
      writeStorage(INSTALLED_KEY, 'true');
      return;
    }

    if (readStorage(INSTALLED_KEY) === 'true' || readStorage(INSTALL_SEEN_KEY) === 'true') {
      return;
    }

    let toastId: string | number | undefined;
    let timer: number | undefined;
    const handleBeforeInstallPrompt = (event: Event) => {
      event.preventDefault();
      deferredPrompt.current = event as BeforeInstallPromptEvent;
    };

    const handleInstalled = () => {
      writeStorage(INSTALLED_KEY, 'true');
      if (timer !== undefined) window.clearTimeout(timer);
      if (toastId !== undefined) toast.dismiss(toastId);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleInstalled);

    timer = window.setTimeout(() => {
      if (readStorage(INSTALLED_KEY) === 'true' || readStorage(INSTALL_SEEN_KEY) === 'true') return;
      writeStorage(INSTALL_SEEN_KEY, 'true');
      toastId = toast(t('installPrompt.title'), {
        icon: <img src="/yetf-logo.svg" alt="" className="h-8 w-8 rounded-md" />,
        description: t('installPrompt.description'),
        duration: 12000,
        action: {
          label: t('installPrompt.action'),
          onClick: () => {
            const promptEvent = deferredPrompt.current;
            if (!promptEvent) {
              toast.info(t('installPrompt.instructions'));
              return;
            }

            void (async () => {
              try {
                await promptEvent.prompt();
                const choice = await promptEvent.userChoice;
                if (choice.outcome === 'accepted') {
                  writeStorage(INSTALLED_KEY, 'true');
                }
                deferredPrompt.current = null;
              } catch (error) {
                console.error('Unable to show the browser installation prompt.', error);
                toast.error(t('installPrompt.failure'));
              }
            })();
          },
        },
      });
    }, 1500);

    return () => {
      if (timer !== undefined) window.clearTimeout(timer);
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleInstalled);
    };
  }, [t]);

  return null;
}
