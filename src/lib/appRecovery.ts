const CHUNK_RELOAD_KEY = 'yetf:chunk-reload-at';
const CHUNK_RELOAD_COOLDOWN_MS = 15000;

const CHUNK_ERROR_PATTERN =
  /ChunkLoadError|Loading chunk|dynamically imported module|Importing a module script failed|error loading dynamically imported module|Failed to fetch dynamically imported module/i;

export function isChunkLoadError(error: unknown): boolean {
  const message =
    error instanceof Error ? `${error.name} ${error.message}` : String(error ?? '');
  return CHUNK_ERROR_PATTERN.test(message);
}

export function reloadOnceForNewVersion(): void {
  try {
    const lastReload = Number(window.sessionStorage.getItem(CHUNK_RELOAD_KEY) || 0);
    if (Number.isFinite(lastReload) && Date.now() - lastReload < CHUNK_RELOAD_COOLDOWN_MS) {
      return;
    }
    window.sessionStorage.setItem(CHUNK_RELOAD_KEY, String(Date.now()));
  } catch {
    // Reloading is still worth trying when storage is unavailable.
  }
  window.location.reload();
}
