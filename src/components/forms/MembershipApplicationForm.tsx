import { useEffect, useMemo, useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { Check, CheckCircle2, Pencil } from 'lucide-react';
import { Button } from '@/src/components/ui/button';
import { Input, Textarea } from '@/src/components/ui/input';
import { Label } from '@/src/components/ui/label';
import { Checkbox } from '@/src/components/ui/checkbox';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/src/components/ui/select';
import {
  FormStepActions,
  FormStepHeader,
  type FormStepMeta,
} from '@/src/components/forms/FormPaginationControls';
import { createMembershipSchema } from '@/src/schemas/forms';
import { publicApi } from '@/src/services/api';
import { ApplicantChatPanel } from '@/src/components/chat/ApplicationChat';
import {
  clampStep,
  getDefaultCategoryForTrack,
  MEMBERSHIP_STEP_FIELDS,
} from '@/src/utils/formPagination';
import type {
  InvolvementTrack,
  MemberCategory,
  PillarId,
  SupportNeedCode,
} from '@/src/types/foundation';

interface OptionItem {
  value: string;
  label: string;
}

interface MembershipFormValues {
  fullName: string;
  email: string;
  phone: string;
  district: string;
  ageGroup: string;
  educationLevel: string;
  track: InvolvementTrack;
  memberCategory: MemberCategory;
  schoolUniversity: string;
  fieldOfStudy: string;
  graduationYear: string;
  skills: string;
  achievementsSummary: string;
  careerGoal: string;
  primaryPillar: PillarId;
  supportNeeds: SupportNeedCode[];
  motivation: string;
  intellectualPropertyNote?: string;
  consentAccepted: boolean;
}

const PILLAR_OPTIONS: PillarId[] = [
  'youth-database',
  'youth-development',
  'leadership',
  'investment',
  'achievements',
];

const SUPPORT_NEED_OPTIONS: SupportNeedCode[] = [
  'employment',
  'internship',
  'capital_investors',
  'leadership_academy',
  'ip_legal_protection',
  'holistic_mentorship',
];

export function MembershipApplicationForm({
  defaultTrack = 'member',
}: {
  defaultTrack?: InvolvementTrack;
}) {
  const { t, i18n } = useTranslation(['forms', 'common']);
  const [submitted, setSubmitted] = useState<{
    id: string;
    applicantToken: string;
    fullName: string;
  } | null>(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [highestVisitedStep, setHighestVisitedStep] = useState(0);

  const schema = useMemo(() => createMembershipSchema(t), [t, i18n.language]);
  const stepsMeta = t('forms:steps.membership', { returnObjects: true }) as FormStepMeta[];
  const ageGroups = t('forms:options.ageGroups', { returnObjects: true }) as OptionItem[];
  const educationLevels = t('forms:options.educationLevels', { returnObjects: true }) as OptionItem[];

  const {
    register,
    control,
    trigger,
    watch,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<MembershipFormValues>({
    resolver: zodResolver(schema),
    mode: 'onTouched',
    defaultValues: {
      fullName: '',
      email: '',
      phone: '',
      district: '',
      ageGroup: '',
      educationLevel: '',
      track: defaultTrack,
      memberCategory: getDefaultCategoryForTrack(defaultTrack),
      schoolUniversity: '',
      fieldOfStudy: '',
      graduationYear: '',
      skills: '',
      achievementsSummary: '',
      careerGoal: '',
      primaryPillar: 'youth-database',
      supportNeeds: ['employment'],
      motivation: '',
      intellectualPropertyNote: '',
      consentAccepted: false,
    },
  });

  useEffect(() => {
    setValue('track', defaultTrack);
    setValue('memberCategory', getDefaultCategoryForTrack(defaultTrack));
  }, [defaultTrack, setValue]);

  const totalSteps = stepsMeta.length || 4;
  const watchedValues = watch();

  const handleNextStep = async () => {
    const fields = [...MEMBERSHIP_STEP_FIELDS[currentStep]] as Array<keyof MembershipFormValues>;
    const valid = await trigger(fields);
    if (!valid) return;
    const next = clampStep(currentStep + 1, totalSteps);
    setCurrentStep(next);
    setHighestVisitedStep((prev) => Math.max(prev, next));
  };

  const handlePrevStep = () => {
    setCurrentStep((prev) => clampStep(prev - 1, totalSteps));
  };

  const handleSelectStep = (stepIndex: number) => {
    setCurrentStep(clampStep(stepIndex, totalSteps));
  };

  const toggleSupportNeed = (need: SupportNeedCode) => {
    const current = watchedValues.supportNeeds || [];
    const exists = current.includes(need);
    const next = exists ? current.filter((item) => item !== need) : [...current, need];
    setValue('supportNeeds', next, { shouldValidate: true, shouldTouch: true });
  };

  const onSubmit = async (values: MembershipFormValues) => {
    try {
      const result = await publicApi.submitMembershipApplication(values);
      setSubmitted({
        id: result.id,
        applicantToken: result.applicantToken,
        fullName: values.fullName,
      });
      toast.success(t('forms:success.membershipSubmitted'));
      setCurrentStep(0);
      setHighestVisitedStep(0);
      reset({
        fullName: '',
        email: '',
        phone: '',
        district: '',
        ageGroup: '',
        educationLevel: '',
        track: defaultTrack,
        memberCategory: getDefaultCategoryForTrack(defaultTrack),
        schoolUniversity: '',
        fieldOfStudy: '',
        graduationYear: '',
        skills: '',
        achievementsSummary: '',
        careerGoal: '',
        primaryPillar: 'youth-database',
        supportNeeds: ['employment'],
        motivation: '',
        intellectualPropertyNote: '',
        consentAccepted: false,
      });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t('common:errorLoading'));
    }
  };

  if (submitted) {
    return (
      <div className="space-y-5">
        <div className="form-motion-in rounded-[28px] bg-[#174B3A] text-white p-7 shadow-[0_28px_70px_-42px_rgba(23,75,58,0.8)] sm:p-9" data-testid="membership-success">
          <div className="flex items-start gap-4">
            <div className="h-11 w-11 rounded-xl bg-[#16A34A] text-[#0B100D] flex items-center justify-center shrink-0">
              <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
            </div>
            <div className="min-w-0 space-y-3">
              <h3 className="font-display text-xl font-extrabold text-white leading-snug">
                {t('forms:success.membershipSubmitted')}
              </h3>
              <p className="break-all text-xs font-semibold uppercase tracking-[0.12em] text-[#16A34A] tabular-nums">
                Ref: {submitted.id}
              </p>
              <div className="pt-2">
                <Button
                  type="button"
                  variant="accent"
                  className="rounded-xl"
                  onClick={() => setSubmitted(null)}
                >
                  {t('forms:success.sendAnother')}
                </Button>
              </div>
            </div>
          </div>
        </div>
        <ApplicantChatPanel
          applicationId={submitted.id}
          applicantToken={submitted.applicantToken}
          applicantName={submitted.fullName}
        />
      </div>
    );
  }

  return (
    <form
      data-testid="membership-application-form"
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
      className="form-motion-in space-y-7"
    >
      <FormStepHeader
        steps={stepsMeta}
        currentStep={currentStep}
        highestVisitedStep={highestVisitedStep}
        onSelectStep={handleSelectStep}
      />

      {/* PAGE 1: Identity and location */}
      {currentStep === 0 && (
        <div className="form-motion-in form-section-card space-y-5" data-testid="membership-step-1">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#15803D]">
            {t('forms:sections.identity')}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="mem-fullName">{t('forms:labels.fullName')}</Label>
              <Input
                id="mem-fullName"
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
              <Label htmlFor="mem-email">{t('forms:labels.email')}</Label>
              <Input
                id="mem-email"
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
              <Label htmlFor="mem-phone">{t('forms:labels.phone')}</Label>
              <Input
                id="mem-phone"
                placeholder={t('forms:placeholders.phone')}
                aria-invalid={Boolean(errors.phone)}
                {...register('phone')}
              />
              {errors.phone && (
                <p role="alert" className="text-xs text-red-700 font-medium">
                  {errors.phone.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="mem-district">{t('forms:labels.district')}</Label>
              <Input
                id="mem-district"
                placeholder={t('forms:placeholders.district')}
                aria-invalid={Boolean(errors.district)}
                {...register('district')}
              />
              {errors.district && (
                <p role="alert" className="text-xs text-red-700 font-medium">
                  {errors.district.message}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5 sm:col-span-2">
              <Label>{t('forms:labels.ageGroup')}</Label>
              <Controller
                name="ageGroup"
                control={control}
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger aria-label={t('forms:labels.ageGroup')}>
                      <SelectValue placeholder={t('forms:labels.ageGroup')} />
                    </SelectTrigger>
                    <SelectContent>
                      {ageGroups.map((opt) => (
                        <SelectItem key={opt.value} value={opt.value}>
                          {opt.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              {errors.ageGroup && (
                <p role="alert" className="text-xs text-red-700 font-medium">
                  {errors.ageGroup.message}
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* PAGE 2: Pillar 1 Youth Database — School, Field of Study, Year & Skills */}
      {currentStep === 1 && (
        <div className="form-motion-in form-section-card space-y-5" data-testid="membership-step-2">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#15803D]">
            {t('forms:sections.background')}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>{t('forms:labels.educationLevel')}</Label>
              <Controller
                name="educationLevel"
                control={control}
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger aria-label={t('forms:labels.educationLevel')}>
                      <SelectValue placeholder={t('forms:labels.educationLevel')} />
                    </SelectTrigger>
                    <SelectContent>
                      {educationLevels.map((opt) => (
                        <SelectItem key={opt.value} value={opt.value}>
                          {opt.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              {errors.educationLevel && (
                <p role="alert" className="text-xs text-red-700 font-medium">
                  {errors.educationLevel.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="mem-graduationYear">{t('forms:labels.graduationYear')}</Label>
              <Input
                id="mem-graduationYear"
                placeholder={t('forms:placeholders.graduationYear')}
                aria-invalid={Boolean(errors.graduationYear)}
                {...register('graduationYear')}
              />
              {errors.graduationYear && (
                <p role="alert" className="text-xs text-red-700 font-medium">
                  {errors.graduationYear.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="mem-school">{t('forms:labels.schoolUniversity')}</Label>
              <Input
                id="mem-school"
                placeholder={t('forms:placeholders.schoolUniversity')}
                aria-invalid={Boolean(errors.schoolUniversity)}
                {...register('schoolUniversity')}
              />
              {errors.schoolUniversity && (
                <p role="alert" className="text-xs text-red-700 font-medium">
                  {errors.schoolUniversity.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="mem-field">{t('forms:labels.fieldOfStudy')}</Label>
              <Input
                id="mem-field"
                placeholder={t('forms:placeholders.fieldOfStudy')}
                aria-invalid={Boolean(errors.fieldOfStudy)}
                {...register('fieldOfStudy')}
              />
              {errors.fieldOfStudy && (
                <p role="alert" className="text-xs text-red-700 font-medium">
                  {errors.fieldOfStudy.message}
                </p>
              )}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="mem-skills">{t('forms:labels.skills')}</Label>
            <Input
              id="mem-skills"
              placeholder={t('forms:placeholders.skills')}
              aria-invalid={Boolean(errors.skills)}
              {...register('skills')}
            />
            {errors.skills && (
              <p role="alert" className="text-xs text-red-700 font-medium">
                {errors.skills.message}
              </p>
            )}
          </div>
        </div>
      )}

      {/* PAGE 3: Achievements, Career Goals & Foundation Pillars */}
      {currentStep === 2 && (
        <div className="form-motion-in form-section-card space-y-5" data-testid="membership-step-3">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#15803D]">
            {t('forms:sections.motivation')}
          </p>

          <div className="space-y-1.5">
            <Label htmlFor="mem-achievements">{t('forms:labels.achievementsSummary')}</Label>
            <Textarea
              id="mem-achievements"
              rows={2}
              placeholder={t('forms:placeholders.achievementsSummary')}
              aria-invalid={Boolean(errors.achievementsSummary)}
              {...register('achievementsSummary')}
            />
            {errors.achievementsSummary && (
              <p role="alert" className="text-xs text-red-700 font-medium">
                {errors.achievementsSummary.message}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="mem-careerGoal">{t('forms:labels.careerGoal')}</Label>
            <Input
              id="mem-careerGoal"
              placeholder={t('forms:placeholders.careerGoal')}
              aria-invalid={Boolean(errors.careerGoal)}
              {...register('careerGoal')}
            />
            {errors.careerGoal && (
              <p role="alert" className="text-xs text-red-700 font-medium">
                {errors.careerGoal.message}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label>{t('forms:labels.primaryPillar')}</Label>
            <Controller
              name="primaryPillar"
              control={control}
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger aria-label={t('forms:labels.primaryPillar')}>
                    <SelectValue placeholder={t('forms:labels.primaryPillar')} />
                  </SelectTrigger>
                  <SelectContent>
                    {PILLAR_OPTIONS.map((pillar) => (
                      <SelectItem key={pillar} value={pillar}>
                        {t(`forms:options.pillars.${pillar}`)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </div>

          <div className="space-y-2">
            <Label>{t('forms:labels.supportNeeds')}</Label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {SUPPORT_NEED_OPTIONS.map((need) => {
                const checked = (watchedValues.supportNeeds || []).includes(need);
                return (
                  <button
                    key={need}
                    type="button"
                    aria-pressed={checked}
                    onClick={() => toggleSupportNeed(need)}
                    className={`min-w-0 rounded-xl border px-3.5 py-2.5 text-left text-xs font-semibold transition-colors cursor-pointer flex items-start gap-2.5 ${
                      checked
                        ? 'bg-[#F1F6F2] border-[#174B3A] text-[#174B3A]'
                        : 'bg-[#F6F8F5] border-[#DDE7E0] text-[#0B100D] hover:border-[#174B3A]'
                    }`}
                  >
                    <span
                      className={`h-4 w-4 rounded flex items-center justify-center border shrink-0 ${
                        checked ? 'bg-[#174B3A] border-[#174B3A] text-white' : 'bg-white border-[#DDE7E0]'
                      }`}
                    >
                      {checked && <Check className="h-3 w-3" aria-hidden="true" />}
                    </span>
                    <span className="min-w-0 break-words leading-snug">
                      {t(`forms:options.supportNeeds.${need}`)}
                    </span>
                  </button>
                );
              })}
            </div>
            {errors.supportNeeds && (
              <p role="alert" className="text-xs text-red-700 font-medium">
                {errors.supportNeeds.message}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="mem-motivation">{t('forms:labels.motivation')}</Label>
            <Textarea
              id="mem-motivation"
              rows={3}
              placeholder={t('forms:placeholders.motivation')}
              aria-invalid={Boolean(errors.motivation)}
              {...register('motivation')}
            />
            {errors.motivation && (
              <p role="alert" className="text-xs text-red-700 font-medium">
                {errors.motivation.message}
              </p>
            )}
          </div>
        </div>
      )}

      {/* PAGE 4: Pillar 5 IP Protection Note, Summary Review & Privacy Pledge */}
      {currentStep === 3 && (
        <div className="form-motion-in form-section-card space-y-5" data-testid="membership-step-4">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#15803D]">
            {t('forms:sections.review')}
          </p>

          <div className="space-y-1.5">
            <Label htmlFor="mem-ipNote">{t('forms:labels.intellectualPropertyNote')}</Label>
            <Textarea
              id="mem-ipNote"
              rows={2}
              placeholder={t('forms:placeholders.intellectualPropertyNote')}
              {...register('intellectualPropertyNote')}
            />
          </div>

          {/* Read-back Database Review Card with fast section edit buttons */}
          <div className="rounded-xl border border-[#DDE7E0] bg-[#F6F8F5] p-5 space-y-4">
            <h3 className="font-display text-sm font-extrabold text-[#174B3A]">
              {t('forms:reviewSummaryTitle')}
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="rounded-lg bg-white border border-[#E6EDE9] p-3.5 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold uppercase tracking-[0.08em] text-[#15803D]">01</span>
                  <button
                    type="button"
                    onClick={() => handleSelectStep(0)}
                    className="inline-flex items-center gap-1 font-semibold text-[#174B3A] hover:underline cursor-pointer"
                  >
                    <Pencil className="h-3 w-3" aria-hidden="true" />
                    <span>{t('forms:pagination.editSection')}</span>
                  </button>
                </div>
                <p className="break-words font-semibold text-[#0B100D]">{watchedValues.fullName}</p>
                <p className="break-words text-[#4B5A52]">{watchedValues.email} · {watchedValues.district}</p>
                <p className="break-words text-[#4B5A52]">{watchedValues.phone} · {watchedValues.ageGroup}</p>
              </div>

              <div className="rounded-lg bg-white border border-[#E6EDE9] p-3.5 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold uppercase tracking-[0.08em] text-[#15803D]">02</span>
                  <button
                    type="button"
                    onClick={() => handleSelectStep(1)}
                    className="inline-flex items-center gap-1 font-semibold text-[#174B3A] hover:underline cursor-pointer"
                  >
                    <Pencil className="h-3 w-3" aria-hidden="true" />
                    <span>{t('forms:pagination.editSection')}</span>
                  </button>
                </div>
                <p className="break-words font-semibold text-[#0B100D]">
                  {watchedValues.schoolUniversity} ({watchedValues.graduationYear})
                </p>
                <p className="break-words text-[#4B5A52]">{watchedValues.fieldOfStudy}</p>
                <p className="break-words text-[#4B5A52]">{watchedValues.skills}</p>
              </div>

              <div className="sm:col-span-2 rounded-lg bg-white border border-[#E6EDE9] p-3.5 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold uppercase tracking-[0.08em] text-[#15803D]">03</span>
                  <button
                    type="button"
                    onClick={() => handleSelectStep(2)}
                    className="inline-flex items-center gap-1 font-semibold text-[#174B3A] hover:underline cursor-pointer"
                  >
                    <Pencil className="h-3 w-3" aria-hidden="true" />
                    <span>{t('forms:pagination.editSection')}</span>
                  </button>
                </div>
                <p className="break-words font-semibold text-[#0B100D]">{watchedValues.careerGoal}</p>
                <p className="break-words text-[#174B3A]">{t(`forms:options.pillars.${watchedValues.primaryPillar}`)}</p>
              </div>
            </div>
          </div>

          {/* Data Privacy Pledge Checkbox */}
          <div className="rounded-xl border border-[#DDE7E0] bg-[#F1F6F2] p-4 space-y-1.5">
            <div className="flex items-start gap-3">
              <Controller
                name="consentAccepted"
                control={control}
                render={({ field }) => (
                  <Checkbox
                    id="mem-consent"
                    checked={field.value}
                    onCheckedChange={(val) => field.onChange(val === true)}
                  />
                )}
              />
              <Label
                htmlFor="mem-consent"
                className="min-w-0 flex-1 text-xs sm:text-sm leading-relaxed font-normal text-[#0B100D] cursor-pointer"
              >
                {t('forms:labels.consent')}
              </Label>
            </div>
            {errors.consentAccepted && (
              <p role="alert" className="text-xs text-red-700 font-medium pl-8">
                {errors.consentAccepted.message}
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
        submitLabel={t('forms:pagination.submitForm')}
      />
    </form>
  );
}
