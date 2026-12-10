export interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

export type InstallOutcome = 'accepted' | 'dismissed' | 'unavailable' | 'failed';

const INSTALL_PROMPT_EVENT = 'yetf:installprompt';
const APP_INSTALLED_EVENT = 'yetf:appinstalled';

declare global {
  interface Window {
    __yetfInstallPrompt?: BeforeInstallPromptEvent | null;
    __yetfAppInstalled?: boolean;
  }
}

export function isStandaloneDisplay(): boolean {
  if (typeof window === 'undefined') return false;
  const standalone =
    window.matchMedia('(display-mode: standalone)').matches ||
    window.matchMedia('(display-mode: fullscreen)').matches ||
    window.matchMedia('(display-mode: minimal-ui)').matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true;
  return standalone;
}

export function getDeferredInstallPrompt(): BeforeInstallPromptEvent | null {
  if (typeof window === 'undefined') return null;
  return window.__yetfInstallPrompt ?? null;
}

export function getInstallState(): { canInstall: boolean; isInstalled: boolean } {
  return {
    canInstall: Boolean(getDeferredInstallPrompt()),
    isInstalled: Boolean(window.__yetfAppInstalled) || isStandaloneDisplay(),
  };
}

export function subscribePwaInstall(listener: () => void): () => void {
  window.addEventListener(INSTALL_PROMPT_EVENT, listener);
  window.addEventListener(APP_INSTALLED_EVENT, listener);
  window.addEventListener('appinstalled', listener);
  return () => {
    window.removeEventListener(INSTALL_PROMPT_EVENT, listener);
    window.removeEventListener(APP_INSTALLED_EVENT, listener);
    window.removeEventListener('appinstalled', listener);
  };
}

export function markAppInstalled(): void {
  window.__yetfAppInstalled = true;
  window.__yetfInstallPrompt = null;
  window.dispatchEvent(new Event(APP_INSTALLED_EVENT));
}

export async function promptInstall(): Promise<InstallOutcome> {
  const deferred = getDeferredInstallPrompt();
  if (!deferred) return 'unavailable';

  window.__yetfInstallPrompt = null;
  try {
    await deferred.prompt();
    const choice = await deferred.userChoice;
    if (choice.outcome === 'accepted') {
      markAppInstalled();
    }
    return choice.outcome;
  } catch (error) {
    console.error('Unable to show the browser installation prompt.', error);
    return 'failed';
  }
}
