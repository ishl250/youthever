import { useEffect, useMemo, useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { Check, CheckCircle2, Pencil } from 'lucide-react';
import { Button } from '@/src/components/ui/button';
import { Input, Textarea } from '@/src/components/ui/input';
import { Label } from '@/src/components/ui/label';
import {
  FormStepActions,
  FormStepHeader,
  type FormStepMeta,
} from '@/src/components/forms/FormPaginationControls';
import { createContactSchema } from '@/src/schemas/forms';
import { publicApi } from '@/src/services/api';
import { clampStep, CONTACT_STEP_FIELDS } from '@/src/utils/formPagination';

export type ContactInquiryType = 'general' | 'partnership' | 'mentorship' | 'media' | 'support';

interface ContactFormValues {
  fullName: string;
  email: string;
  phone?: string;
  organization?: string;
  inquiryType: ContactInquiryType;
  subject: string;
  message: string;
}

const INQUIRY_OPTIONS: ContactInquiryType[] = [
  'general',
  'partnership',
  'mentorship',
  'media',
  'support',
];

export function ContactForm({
  defaultType = 'general',
}: {
  defaultType?: ContactInquiryType;
}) {
  const { t, i18n } = useTranslation(['forms', 'common']);
  const [sentId, setSentId] = useState<string | null>(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [highestVisitedStep, setHighestVisitedStep] = useState(0);

  const schema = useMemo(() => createContactSchema(t), [t, i18n.language]);
  const stepsMeta = t('forms:steps.contact', { returnObjects: true }) as FormStepMeta[];

  const {
    register,
    control,
    trigger,
    watch,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(schema),
    mode: 'onTouched',
    defaultValues: {
      fullName: '',
      email: '',
      phone: '',
      organization: '',
      inquiryType: defaultType,
      subject: '',
      message: '',
    },
  });

  useEffect(() => {
    setValue('inquiryType', defaultType);
  }, [defaultType, setValue]);

  const totalSteps = stepsMeta.length || 3;
  const watched = watch();

  const handleNextStep = async () => {
    const fields = [...CONTACT_STEP_FIELDS[currentStep]] as Array<keyof ContactFormValues>;
    const valid = await trigger(fields);
    if (!valid) return;
    const next = clampStep(currentStep + 1, totalSteps);
    setCurrentStep(next);
    setHighestVisitedStep((prev) => Math.max(prev, next));
  };

  const handlePrevStep = () => {
    setCurrentStep((prev) => clampStep(prev - 1, totalSteps));
  };

  const onSubmit = async (values: ContactFormValues) => {
    try {
      const res = await publicApi.submitContact(values);
      setSentId(res.id);
      toast.success(t('forms:success.contactSubmitted'));
      setCurrentStep(0);
      setHighestVisitedStep(0);
      reset({
        ...values,
        fullName: '',
        email: '',
        phone: '',
        organization: '',
        subject: '',
        message: '',
      });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t('common:errorLoading'));
    }
  };

  if (sentId) {
    return (
      <div className="rounded-2xl bg-[#174B3A] text-white p-7 sm:p-9" data-testid="contact-success">
        <div className="flex items-start gap-4">
          <div className="h-11 w-11 rounded-xl bg-[#16A34A] text-[#0B100D] flex items-center justify-center shrink-0">
            <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
          </div>
          <div className="space-y-3">
            <h3 className="font-display text-xl font-extrabold text-white leading-snug">
              {t('forms:success.contactSubmitted')}
            </h3>
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#16A34A] tabular-nums">
              Ref: {sentId}
            </p>
            <div className="pt-2">
              <Button
                type="button"
                variant="accent"
                className="rounded-xl"
                onClick={() => setSentId(null)}
              >
                {t('forms:success.sendAnother')}
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form
      data-testid="contact-inquiry-form"
      onSubmit={handleSubmit(onSubmit)}
      onKeyDown={(e) => {
        if (
          e.key === 'Enter' &&
          currentStep < totalSteps - 1 &&
          (e.target as HTMLElement)?.tagName === 'INPUT'
        ) {
          e.preventDefault();
          void handleNextStep();
        }
      }}
      noValidate
      className="space-y-7"
    >
      <FormStepHeader
        steps={stepsMeta}
        currentStep={currentStep}
        highestVisitedStep={highestVisitedStep}
        onSelectStep={(idx) => setCurrentStep(clampStep(idx, totalSteps))}
      />

      {/* PAGE 1: Concept Note Governance / Program Desk Selector */}
      {currentStep === 0 && (
        <div className="space-y-4" data-testid="contact-step-1">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#15803D]">
            {t('forms:sections.inquiryTopic')}
          </p>
          <Controller
            name="inquiryType"
            control={control}
            render={({ field }) => (
              <div
                role="group"
                aria-label={t('forms:labels.inquiryType')}
                className="grid grid-cols-1 sm:grid-cols-2 gap-3"
              >
                {INQUIRY_OPTIONS.map((option) => {
                  const selected = field.value === option;
                  return (
                    <button
                      key={option}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => field.onChange(option)}
                      className={`rounded-xl border px-4 py-3.5 text-left text-xs sm:text-sm font-semibold transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                        selected
                          ? 'bg-[#174B3A] border-[#174B3A] text-white'
                          : 'bg-[#F6F8F5] border-[#DDE7E0] text-[#0B100D] hover:border-[#174B3A] hover:bg-white'
                      }`}
                    >
                      <span>{t(`forms:options.inquiryTypes.${option}`)}</span>
                      {selected && <Check className="h-4 w-4 text-[#16A34A] shrink-0" aria-hidden="true" />}
                    </button>
                  );
                })}
              </div>
            )}
          />
        </div>
      )}

      {/* PAGE 2: Sender & Organization Identity */}
      {currentStep === 1 && (
        <div className="space-y-4" data-testid="contact-step-2">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#15803D]">
            {t('forms:sections.contactDetails')}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="cnt-name">{t('forms:labels.fullName')}</Label>
              <Input
                id="cnt-name"
                placeholder={t('forms:placeholders.fullName')}
                aria-invalid={Boolean(errors.fullName)}
                {...register('fullName')}
              />
              {errors.fullName && (
                <p role="alert" className="text-xs text-red-700 font-medium">
                  {errors.fullName.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="cnt-email">{t('forms:labels.email')}</Label>
              <Input
                id="cnt-email"
                type="email"
                placeholder={t('forms:placeholders.email')}
                aria-invalid={Boolean(errors.email)}
                {...register('email')}
              />
              {errors.email && (
                <p role="alert" className="text-xs text-red-700 font-medium">
                  {errors.email.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="cnt-phone">{t('forms:labels.phoneOptional')}</Label>
              <Input
                id="cnt-phone"
                placeholder={t('forms:placeholders.phone')}
                {...register('phone')}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="cnt-org">{t('forms:labels.organization')}</Label>
              <Input
                id="cnt-org"
                placeholder={t('forms:placeholders.organization')}
                {...register('organization')}
              />
            </div>
          </div>
        </div>
      )}

      {/* PAGE 3: Subject, Message & Quick Review */}
      {currentStep === 2 && (
        <div className="space-y-4" data-testid="contact-step-3">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#15803D]">
            {t('forms:sections.yourMessage')}
          </p>

          <div className="rounded-xl border border-[#DDE7E0] bg-[#F6F8F5] px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="text-[#0B100D]">
              <span className="font-semibold text-[#174B3A]">
                {t(`forms:options.inquiryTypes.${watched.inquiryType}`)}
              </span>
              {watched.fullName && <span> · {watched.fullName}</span>}
            </div>
            <button
              type="button"
              onClick={() => setCurrentStep(0)}
              className="inline-flex items-center gap-1 font-semibold text-[#174B3A] hover:underline cursor-pointer"
            >
              <Pencil className="h-3 w-3" aria-hidden="true" />
              <span>{t('forms:pagination.editSection')}</span>
            </button>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="cnt-subject">{t('forms:labels.subject')}</Label>
            <Input
              id="cnt-subject"
              placeholder={t('forms:placeholders.subject')}
              aria-invalid={Boolean(errors.subject)}
              {...register('subject')}
            />
            {errors.subject && (
              <p role="alert" className="text-xs text-red-700 font-medium">
                {errors.subject.message}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="cnt-message">{t('forms:labels.message')}</Label>
            <Textarea
              id="cnt-message"
              rows={5}
              placeholder={t('forms:placeholders.message')}
              aria-invalid={Boolean(errors.message)}
              {...register('message')}
            />
            {errors.message && (
              <p role="alert" className="text-xs text-red-700 font-medium">
                {errors.message.message}
              </p>
            )}
          </div>
        </div>
      )}

      <FormStepActions
        currentStep={currentStep}
        totalSteps={totalSteps}
        onPrev={handlePrevStep}
        onNext={handleNextStep}
        isSubmitting={isSubmitting}
        submitLabel={t('forms:pagination.submitMessage')}
      />
    </form>
  );
}
