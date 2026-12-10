import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './app/App';
import { isChunkLoadError, reloadOnceForNewVersion } from './lib/appRecovery';
import './index.css';

if (typeof window !== 'undefined') {
  window.addEventListener('vite:preloadError', (event) => {
    event.preventDefault();
    reloadOnceForNewVersion();
  });

  window.addEventListener('unhandledrejection', (event) => {
    if (!isChunkLoadError(event.reason)) return;
    event.preventDefault();
    reloadOnceForNewVersion();
  });
}

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('/service-worker.js', { updateViaCache: 'none' })
      .then((registration) => {
        const checkForUpdate = () => {
          if (document.visibilityState === 'visible') {
            void registration.update().catch(() => undefined);
          }
        };
        document.addEventListener('visibilitychange', checkForUpdate);
        window.addEventListener('online', checkForUpdate);
      })
      .catch((error: unknown) => {
        console.error('Unable to register the YETF service worker.', error);
      });
  });
}

const rootElement = document.getElementById('root');
if (rootElement) {
  createRoot(rootElement).render(
    <StrictMode>
      <App />
    </StrictMode>
  );
}
