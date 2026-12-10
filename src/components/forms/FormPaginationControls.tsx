import { useTranslation } from 'react-i18next';
import { ArrowLeft, ArrowRight, Check, Lock } from 'lucide-react';
import { Button } from '@/src/components/ui/button';
import { getStepProgressPercent } from '@/src/utils/formPagination';

export interface FormStepMeta {
  code: string;
  title: string;
}

export function FormStepHeader({
  steps,
  currentStep,
  highestVisitedStep,
  onSelectStep,
}: {
  steps: FormStepMeta[];
  currentStep: number;
  highestVisitedStep: number;
  onSelectStep: (stepIndex: number) => void;
}) {
  const { t } = useTranslation('forms');
  const percent = getStepProgressPercent(currentStep, steps.length);

  return (
    <div className="space-y-4 pb-6 border-b border-[#E6EDE9]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span
          data-testid="form-step-counter"
          className="text-xs font-bold uppercase tracking-[0.14em] text-[#15803D] tabular-nums"
        >
          {t('forms:pagination.stepCounter', {
            current: String(currentStep + 1).padStart(2, '0'),
            total: String(steps.length).padStart(2, '0'),
          })}
        </span>
        <span className="text-xs font-semibold text-[#174B3A] tabular-nums">{percent}%</span>
      </div>

      {/* Linear progress bar */}
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#E6EDE9]" aria-hidden="true">
        <div
          className="h-full bg-[#174B3A] transition-all duration-300"
          style={{ width: `${percent}%` }}
        />
      </div>

      {/* Interactive step switcher tabs */}
      <div
        role="group"
        aria-label={t('pagination.stepsLabel')}
        className="flex gap-2 overflow-x-auto pb-1 sm:grid sm:overflow-visible sm:pb-0"
        style={{ gridTemplateColumns: `repeat(${Math.min(steps.length, 4)}, minmax(0, 1fr))` }}
      >
        {steps.map((step, idx) => {
          const isCurrent = idx === currentStep;
          const isCompleted = idx < currentStep || idx <= highestVisitedStep;
          const canNavigate = idx <= highestVisitedStep;
          return (
            <button
              key={step.code}
              type="button"
              aria-current={isCurrent ? 'step' : undefined}
              disabled={!canNavigate && !isCurrent}
              onClick={() => {
                if (canNavigate) onSelectStep(idx);
              }}
              className={`min-w-[10.5rem] shrink-0 text-left rounded-xl border px-3 py-2.5 transition-colors flex items-start gap-2 sm:min-w-0 sm:shrink ${
                isCurrent
                  ? 'bg-[#174B3A] border-[#174B3A] text-white cursor-pointer'
                  : canNavigate
                    ? 'bg-[#F6F8F5] border-[#DDE7E0] text-[#0B100D] hover:border-[#174B3A] cursor-pointer'
                    : 'bg-[#F6F8F5]/60 border-[#E6EDE9] text-[#4B5A52]/60 cursor-not-allowed'
              }`}
            >
              <span
                className={`h-6 w-6 rounded-lg text-[11px] font-bold flex items-center justify-center shrink-0 tabular-nums ${
                  isCurrent
                    ? 'bg-[#16A34A] text-[#0B100D]'
                    : isCompleted && idx < currentStep
                      ? 'bg-[#174B3A] text-white'
                      : 'bg-white border border-[#DDE7E0] text-[#4B5A52]'
                }`}
              >
                {idx < currentStep ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : step.code}
              </span>
              <span className="min-w-0 break-words text-xs font-semibold leading-snug">
                {step.title}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function FormStepActions({
  currentStep,
  totalSteps,
  onPrev,
  onNext,
  isSubmitting,
  submitLabel,
}: {
  currentStep: number;
  totalSteps: number;
  onPrev: () => void;
  onNext: () => void;
  isSubmitting: boolean;
  submitLabel: string;
}) {
  const { t } = useTranslation(['forms', 'common']);
  const isFirst = currentStep === 0;
  const isLast = currentStep === totalSteps - 1;

  return (
    <div className="pt-4 border-t border-[#E6EDE9] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <p className="inline-flex items-start gap-2 text-xs leading-5 text-[#4B5A52] max-w-md">
        <Lock className="mt-0.5 h-3.5 w-3.5 text-[#174B3A] shrink-0" aria-hidden="true" />
        <span className="min-w-0 break-words">{t('forms:privacyPledge')}</span>
      </p>

      <div className="flex w-full flex-col items-stretch gap-2.5 sm:w-auto sm:shrink-0 sm:flex-row sm:items-center">
        {!isFirst && (
          <Button
            type="button"
            variant="outline"
            size="lg"
            onClick={onPrev}
            disabled={isSubmitting}
            className="h-auto min-h-12 w-full whitespace-normal rounded-xl px-5 py-2.5 text-center sm:w-auto"
          >
            <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{t('forms:pagination.prevStep')}</span>
          </Button>
        )}

        {isLast ? (
          <Button
            type="submit"
            variant="accent"
            size="lg"
            disabled={isSubmitting}
            className="h-auto min-h-12 w-full whitespace-normal rounded-xl px-7 py-2.5 text-center sm:w-auto"
          >
            <span>{isSubmitting ? t('common:submitting') : submitLabel}</span>
            <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
          </Button>
        ) : (
          <Button
            type="button"
            variant="default"
            size="lg"
            onClick={onNext}
            className="h-auto min-h-12 w-full whitespace-normal rounded-xl px-7 py-2.5 text-center sm:w-auto"
          >
            <span>{t('forms:pagination.nextStep')}</span>
            <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
          </Button>
        )}
      </div>
    </div>
  );
}

export function ListPaginationBar({
  page,
  totalPages,
  startIndex,
  endIndex,
  totalItems,
  hasPrev,
  hasNext,
  onPageChange,
}: {
  page: number;
  totalPages: number;
  startIndex: number;
  endIndex: number;
  totalItems: number;
  hasPrev: boolean;
  hasNext: boolean;
  onPageChange: (nextPage: number) => void;
}) {
  const { t } = useTranslation('forms');
  if (totalPages <= 1) return null;

  return (
    <div className="pt-4 border-t border-[#E6EDE9] flex flex-wrap items-center justify-between gap-3">
      <p className="text-xs text-[#4B5A52] tabular-nums">
        {t('forms:pagination.showingRange', {
          start: startIndex,
          end: endIndex,
          total: totalItems,
        })}
      </p>
      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={!hasPrev}
          onClick={() => onPageChange(page - 1)}
          className="rounded-lg"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{t('forms:pagination.previousPage')}</span>
        </Button>
        <span className="text-xs font-semibold text-[#174B3A] px-2 tabular-nums">
          {t('forms:pagination.pageLabel', { page, totalPages })}
        </span>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={!hasNext}
          onClick={() => onPageChange(page + 1)}
          className="rounded-lg"
        >
          <span>{t('forms:pagination.nextPage')}</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Button>
      </div>
    </div>
  );
}
