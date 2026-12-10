const CHUNK_RELOAD_KEY = 'yetf:chunk-reload-at';
const HARD_RECOVERY_KEY = 'yetf:hard-recovery-at';

const CHUNK_RELOAD_COOLDOWN_MS = 15000;
const HARD_RECOVERY_WINDOW_MS = 60 * 1000;
const HARD_RECOVERY_GUARD_MS = 2 * 60 * 1000;

const CHUNK_ERROR_PATTERN =
  /ChunkLoadError|Loading chunk|dynamically imported module|Importing a module script failed|error loading dynamically imported module|Failed to fetch dynamically imported module/i;

export function isChunkLoadError(error: unknown): boolean {
  const message =
    error instanceof Error ? `${error.name} ${error.message}` : String(error ?? '');
  return CHUNK_ERROR_PATTERN.test(message);
}

function readTimestamp(key: string): number {
  try {
    const value = Number(window.sessionStorage.getItem(key) || 0);
    return Number.isFinite(value) ? value : 0;
  } catch {
    return 0;
  }
}

function writeTimestamp(key: string): void {
  try {
    window.sessionStorage.setItem(key, String(Date.now()));
  } catch {
    // Recovery still proceeds when storage is unavailable.
  }
}

async function clearRuntimeCaches(): Promise<void> {
  try {
    if ('serviceWorker' in navigator) {
      const registrations = await navigator.serviceWorker.getRegistrations();
      await Promise.all(registrations.map((registration) => registration.unregister()));
    }
  } catch {
    // Ignore; cache clearing may still succeed.
  }
  try {
    if ('caches' in window) {
      const keys = await window.caches.keys();
      await Promise.all(keys.map((key) => window.caches.delete(key)));
    }
  } catch {
    // Ignore; the reload below can still fetch fresh assets.
  }
}

let hardRecoveryStarted = false;

export function hardRecoverApp(): void {
  if (hardRecoveryStarted) return;
  hardRecoveryStarted = true;
  writeTimestamp(HARD_RECOVERY_KEY);

  let reloaded = false;
  const reload = () => {
    if (reloaded) return;
    reloaded = true;
    window.location.reload();
  };

  const fallbackTimer = window.setTimeout(reload, 2000);
  void clearRuntimeCaches().finally(() => {
    window.clearTimeout(fallbackTimer);
    reload();
  });
}

export function reloadOnceForNewVersion(): void {
  const now = Date.now();
  const lastHardRecovery = readTimestamp(HARD_RECOVERY_KEY);
  if (lastHardRecovery && now - lastHardRecovery < HARD_RECOVERY_GUARD_MS) {
    return;
  }

  const lastReload = readTimestamp(CHUNK_RELOAD_KEY);
  if (lastReload && now - lastReload < HARD_RECOVERY_WINDOW_MS) {
    hardRecoverApp();
    return;
  }

  if (lastReload && now - lastReload < CHUNK_RELOAD_COOLDOWN_MS) {
    return;
  }

  writeTimestamp(CHUNK_RELOAD_KEY);
  window.location.reload();
}
