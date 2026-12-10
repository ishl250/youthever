import { useCallback, useEffect, useState } from 'react';
import { getInstallState, promptInstall, subscribePwaInstall } from '@/src/lib/pwaInstall';

export function usePwaInstall() {
  const [installState, setInstallState] = useState(getInstallState);

  useEffect(() => {
    const sync = () => setInstallState(getInstallState());
    sync();

    const unsubscribe = subscribePwaInstall(sync);
    const displayMode = window.matchMedia('(display-mode: standalone)');
    displayMode.addEventListener?.('change', sync);
    return () => {
      unsubscribe();
      displayMode.removeEventListener?.('change', sync);
    };
  }, []);

  const install = useCallback(async () => {
    const outcome = await promptInstall();
    setInstallState(getInstallState());
    return outcome;
  }, []);

  return { ...installState, install };
}
