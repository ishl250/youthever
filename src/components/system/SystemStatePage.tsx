import type { LucideIcon } from 'lucide-react';
import { ArrowRight, CheckCircle2, ShieldCheck } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { buttonVariants } from '@/src/components/ui/button';
import { SystemIllustration, type SystemStateVariant } from './SystemIllustration';
import { cn } from '@/src/lib/utils';

export interface SystemStateAction {
  label: string;
  href?: string;
  onClick?: () => void;
  variant?: 'default' | 'accent' | 'secondary' | 'outline' | 'ghost';
  icon?: LucideIcon;
}

interface SystemStatePageProps {
  variant: SystemStateVariant;
  kicker: string;
  title: string;
  description: string;
  actions: SystemStateAction[];
  tips?: string[];
  footnote?: string;
  fullScreen?: boolean;
  overlay?: boolean;
}

const PILL_STYLES: Record<SystemStateVariant, { pill: string; dot: string }> = {
  'not-found': {
    pill: 'bg-[#E8F6ED] text-[#15803D]',
    dot: 'bg-[#2BC46F]',
  },
  offline: {
    pill: 'bg-[#FFF7E6] text-[#A16207]',
    dot: 'bg-[#F59E0B]',
  },
  error: {
    pill: 'bg-[#FFF1F2] text-[#BE123C]',
    dot: 'bg-[#FB7185]',
  },
};

function SystemAction({ action }: { action: SystemStateAction }) {
  const Icon = action.icon || ArrowRight;
  const className = cn(
    buttonVariants({ variant: action.variant || 'outline', size: 'lg' }),
    'h-auto min-h-12 max-w-full whitespace-normal rounded-xl px-5 py-3 text-center'
  );
  const content = (
    <>
      <span>{action.label}</span>
      <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
    </>
  );

  if (action.href) {
    return (
      <a href={action.href} className={className}>
        {content}
      </a>
    );
  }

  return (
    <button type="button" onClick={action.onClick} className={className}>
      {content}
    </button>
  );
}

export function SystemStatePage({
  variant,
  kicker,
  title,
  description,
  actions,
  tips,
  footnote,
  fullScreen = false,
  overlay = false,
}: SystemStatePageProps) {
  const { t } = useTranslation('common');
  const tone = PILL_STYLES[variant];

  const content = (
    <main id="main-content" className="relative flex-1">
      <div
        className={cn(
          'mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8',
          fullScreen ? 'py-8 sm:py-12' : 'py-14 sm:py-20'
        )}
      >
        <div className="relative overflow-hidden rounded-[30px] border border-[#DDE7E0] bg-white p-5 shadow-[0_32px_100px_-70px_rgba(23,75,58,0.7)] sm:p-8 lg:p-12">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-[#3DDC84]/10 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-32 right-0 h-80 w-80 rounded-full bg-[#174B3A]/5 blur-3xl"
          />

          <div className="relative grid gap-8 lg:grid-cols-12 lg:items-center lg:gap-12">
            <div className="min-w-0 lg:col-span-6">
              <span
                className={cn(
                  'inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[11px] font-extrabold uppercase tracking-[0.14em]',
                  tone.pill
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn('h-1.5 w-1.5 rounded-full', tone.dot)}
                />
                {kicker}
              </span>

              <h1
                id="system-state-title"
                tabIndex={-1}
                className="mt-5 max-w-xl font-display text-3xl font-extrabold leading-[1.08] tracking-tight text-[#0B100D] text-balance outline-none sm:text-4xl lg:text-[3.25rem]"
              >
                {title}
              </h1>
              <p className="mt-5 max-w-xl text-sm leading-7 text-[#4B5A52] sm:text-base">
                {description}
              </p>

              {tips && tips.length > 0 && (
                <ul className="mt-6 space-y-2.5">
                  {tips.map((tip) => (
                    <li
                      key={tip}
                      className="flex items-start gap-2.5 text-xs leading-6 text-[#4B5A52] sm:text-sm"
                    >
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#15803D]"
                        aria-hidden="true"
                      />
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              )}

              <div className="mt-7 flex flex-wrap items-center gap-3">
                {actions.map((action) => (
                  <SystemAction key={action.label} action={action} />
                ))}
              </div>

              {footnote && (
                <p className="mt-5 break-words rounded-xl border border-[#E6EDE8] bg-[#F7FBF8] px-4 py-3 font-mono text-[11px] leading-5 text-[#5C6B63]">
                  {footnote}
                </p>
              )}

              <p className="mt-6 flex items-center gap-2 text-[11px] font-semibold text-[#718078]">
                <ShieldCheck className="h-3.5 w-3.5 text-[#15803D]" aria-hidden="true" />
                {t('systemPages.secureNote')}
              </p>
            </div>

            <div className="min-w-0 lg:col-span-6">
              <SystemIllustration variant={variant} />
            </div>
          </div>
        </div>
      </div>
    </main>
  );

  if (overlay) {
    return (
      <div
        role="alertdialog"
        aria-modal="true"
        aria-label={title}
        className="fixed inset-0 z-[200] flex min-h-screen flex-col overflow-y-auto bg-[#F6F8F5]"
      >
        <header className="mx-auto flex w-full max-w-6xl flex-col gap-3 px-4 pt-5 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <a href="/" className="inline-flex items-center gap-2.5">
            <img src="/yetf-logo.svg" alt="" className="h-9 w-9 rounded-xl" aria-hidden="true" />
            <span className="font-display text-sm font-extrabold text-[#174B3A]">
              {t('brandName')}
            </span>
          </a>
          <span className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.14em] text-[#5C6B63]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#F59E0B]" aria-hidden="true" />
            {t('systemPages.offline.status')}
          </span>
        </header>
        {content}
      </div>
    );
  }

  if (!fullScreen) return content;

  return (
    <div className="flex min-h-screen flex-col bg-[#F6F8F5]">
      <header className="mx-auto flex w-full max-w-6xl flex-col gap-3 px-4 pt-6 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <a href="/" className="inline-flex items-center gap-2.5">
          <img src="/yetf-logo.svg" alt="" className="h-9 w-9 rounded-xl" aria-hidden="true" />
          <span className="font-display text-sm font-extrabold text-[#174B3A]">
            {t('brandName')}
          </span>
        </a>
        <span className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.14em] text-[#5C6B63]">
          <ShieldCheck className="h-3.5 w-3.5 text-[#15803D]" aria-hidden="true" />
          {t('systemPages.brandNote')}
        </span>
      </header>
      {content}
    </div>
  );
}
