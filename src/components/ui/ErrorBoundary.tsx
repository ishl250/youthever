import React, { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Home, RefreshCw, RotateCcw } from 'lucide-react';
import { SystemStatePage } from '@/src/components/system/SystemStatePage';
import { hardRecoverApp, isChunkLoadError, reloadOnceForNewVersion } from '@/src/lib/appRecovery';

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
  errorId: string | null;
}

function createErrorId(): string {
  return `YETF-${Date.now().toString(36).toUpperCase()}`;
}

function ErrorFallback({
  error,
  errorId,
  onRetry,
  onReload,
}: {
  error: Error | null;
  errorId: string | null;
  onRetry: () => void;
  onReload: () => void;
}) {
  const { t } = useTranslation('common');

  useEffect(() => {
    const title = document.getElementById('system-state-title');
    title?.focus({ preventScroll: true });
  }, []);

  const reference = import.meta.env.DEV
    ? [errorId, error?.message?.slice(0, 180)].filter(Boolean).join(' · ')
    : errorId || undefined;

  return (
    <div role="alert" aria-live="assertive">
      <SystemStatePage
        variant="error"
        fullScreen
        kicker={t('systemPages.error.kicker')}
        title={t('systemPages.error.title')}
        description={t('systemPages.error.description')}
        tips={[t('systemPages.error.tip1'), t('systemPages.error.tip2')]}
        footnote={
          reference
            ? `${t('systemPages.error.reference')}: ${reference}`
            : undefined
        }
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
    </div>
  );
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, error: null, errorId: null };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error, errorId: createErrorId() };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('Unhandled application error', error, info.componentStack);
    if (isChunkLoadError(error)) {
      reloadOnceForNewVersion();
    }
  }

  private handleRetry = (): void => {
    this.setState({ hasError: false, error: null, errorId: null });
  };

  private handleReload = (): void => {
    hardRecoverApp();
  };

  render() {
    if (this.state.hasError) {
      return (
        <ErrorFallback
          error={this.state.error}
          errorId={this.state.errorId}
          onRetry={this.handleRetry}
          onReload={this.handleReload}
        />
      );
    }
    return this.props.children;
  }
}
