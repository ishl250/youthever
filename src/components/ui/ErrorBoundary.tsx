import React from 'react';
import { useTranslation } from 'react-i18next';
import { Home, RefreshCw, RotateCcw } from 'lucide-react';
import { SystemStatePage } from '@/src/components/system/SystemStatePage';

const CHUNK_RELOAD_KEY = 'yetf:chunk-reload-at';

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

function isChunkLoadError(error: Error): boolean {
  const message = `${error.name} ${error.message}`;
  return /ChunkLoadError|Loading chunk|dynamically imported module|Importing a module script failed/i.test(
    message
  );
}

function ErrorFallback({
  error,
  onRetry,
  onReload,
}: {
  error: Error | null;
  onRetry: () => void;
  onReload: () => void;
}) {
  const { t } = useTranslation('common');
  const reference =
    error?.message && import.meta.env.DEV
      ? `${t('systemPages.error.reference')}: ${error.message.slice(0, 180)}`
      : undefined;

  return (
    <SystemStatePage
      variant="error"
      fullScreen
      kicker={t('systemPages.error.kicker')}
      title={t('systemPages.error.title')}
      description={t('systemPages.error.description')}
      tips={[t('systemPages.error.tip1'), t('systemPages.error.tip2')]}
      footnote={reference}
      actions={[
        {
          label: t('systemPages.error.retry'),
          onClick: onRetry,
          variant: 'accent',
          icon: RotateCcw,
        },
        {
          label: t('systemPages.error.reload'),
          onClick: onReload,
          variant: 'outline',
          icon: RefreshCw,
        },
        {
          label: t('systemPages.error.home'),
          href: '/',
          variant: 'ghost',
          icon: Home,
        },
      ]}
    />
  );
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error): void {
    if (!isChunkLoadError(error)) return;

    try {
      const lastReload = Number(window.sessionStorage.getItem(CHUNK_RELOAD_KEY) || 0);
      if (Date.now() - lastReload < 15000) return;
      window.sessionStorage.setItem(CHUNK_RELOAD_KEY, String(Date.now()));
      window.location.reload();
    } catch {
      // The fallback remains available when session storage or reload is blocked.
    }
  }

  private handleRetry = (): void => {
    this.setState({ hasError: false, error: null });
  };

  private handleReload = (): void => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <ErrorFallback
          error={this.state.error}
          onRetry={this.handleRetry}
          onReload={this.handleReload}
        />
      );
    }
    return this.props.children;
  }
}
