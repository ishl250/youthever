import { useEffect, useMemo, useRef, useState } from 'react';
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

const MEMBER_CATEGORIES: MemberCategory[] = [
  'active_member',
  'honorary_founder',
  'founding_member',
  'partner_sponsor',
];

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
  const [submittedId, setSubmittedId] = useState<string | null>(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [highestVisitedStep, setHighestVisitedStep] = useState(0);
  const categoryTouchedRef = useRef(false);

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
    if (!categoryTouchedRef.current) {
      setValue('memberCategory', getDefaultCategoryForTrack(defaultTrack));
    }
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
      setSubmittedId(result.id);
      toast.success(t('forms:success.membershipSubmitted'));
      categoryTouchedRef.current = false;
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

  if (submittedId) {
    return (
      <div className="rounded-2xl bg-[#174B3A] text-white p-7 sm:p-9" data-testid="membership-success">
        <div className="flex items-start gap-4">
          <div className="h-11 w-11 rounded-xl bg-[#F28C28] text-[#222C29] flex items-center justify-center shrink-0">
            <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
          </div>
          <div className="space-y-3">
            <h3 className="font-display text-xl font-extrabold text-white leading-snug">
              {t('forms:success.membershipSubmitted')}
            </h3>
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#F28C28] tabular-nums">
              Ref: {submittedId}
            </p>
            <div className="pt-2">
              <Button
                type="button"
                variant="accent"
                className="rounded-xl"
                onClick={() => setSubmittedId(null)}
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
      className="space-y-7"
    >
      <FormStepHeader
        steps={stepsMeta}
        currentStep={currentStep}
        highestVisitedStep={highestVisitedStep}
        onSelectStep={handleSelectStep}
      />

      {/* PAGE 1: Identity, Location & Concept Note Membership Category */}
      {currentStep === 0 && (
        <div className="space-y-5" data-testid="membership-step-1">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#D97716]">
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
            <div className="space-y-1.5">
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

            <div className="space-y-1.5">
              <Label>{t('forms:labels.track')}</Label>
              <Controller
                name="track"
                control={control}
                render={({ field }) => (
                  <Select
                    value={field.value}
                    onValueChange={(val) => {
                      const nextTrack = val as InvolvementTrack;
                      field.onChange(nextTrack);
                      if (!categoryTouchedRef.current) {
                        setValue('memberCategory', getDefaultCategoryForTrack(nextTrack));
                      }
                    }}
                  >
                    <SelectTrigger aria-label={t('forms:labels.track')}>
                      <SelectValue placeholder={t('forms:labels.track')} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="member">{t('forms:options.tracks.member')}</SelectItem>
                      <SelectItem value="mentor">{t('forms:options.tracks.mentor')}</SelectItem>
                      <SelectItem value="volunteer">{t('forms:options.tracks.volunteer')}</SelectItem>
                      <SelectItem value="partner">{t('forms:options.tracks.partner')}</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
            </div>
          </div>

          {/* Concept Note Section VI.3: Official Membership Categories */}
          <div className="space-y-2 pt-1">
            <Label>{t('forms:labels.memberCategory')}</Label>
            <Controller
              name="memberCategory"
              control={control}
              render={({ field }) => (
                <div
                  role="group"
                  aria-label={t('forms:labels.memberCategory')}
                  className="grid grid-cols-1 sm:grid-cols-2 gap-2.5"
                >
                  {MEMBER_CATEGORIES.map((category) => {
                    const selected = field.value === category;
                    return (
                      <button
                        key={category}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => {
                          categoryTouchedRef.current = true;
                          field.onChange(category);
                        }}
                        className={`rounded-xl border px-4 py-3 text-left text-xs sm:text-sm font-semibold transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                          selected
                            ? 'bg-[#174B3A] border-[#174B3A] text-white'
                            : 'bg-[#F7F8F4] border-[#D8E2DC] text-[#222C29] hover:border-[#174B3A] hover:bg-white'
                        }`}
                      >
                        <span>{t(`forms:options.memberCategories.${category}`)}</span>
                        {selected && <Check className="h-4 w-4 text-[#F28C28] shrink-0" aria-hidden="true" />}
                      </button>
                    );
                  })}
                </div>
              )}
            />
          </div>
        </div>
      )}

      {/* PAGE 2: Pillar 1 Youth Database — School, Field of Study, Year & Skills */}
      {currentStep === 1 && (
        <div className="space-y-5" data-testid="membership-step-2">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#D97716]">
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
        <div className="space-y-5" data-testid="membership-step-3">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#D97716]">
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
                    className={`rounded-xl border px-3.5 py-2.5 text-left text-xs font-semibold transition-colors cursor-pointer flex items-center gap-2.5 ${
                      checked
                        ? 'bg-[#ECF3EE] border-[#174B3A] text-[#174B3A]'
                        : 'bg-[#F7F8F4] border-[#D8E2DC] text-[#222C29] hover:border-[#174B3A]'
                    }`}
                  >
                    <span
                      className={`h-4 w-4 rounded flex items-center justify-center border shrink-0 ${
                        checked ? 'bg-[#174B3A] border-[#174B3A] text-white' : 'bg-white border-[#D8E2DC]'
                      }`}
                    >
                      {checked && <Check className="h-3 w-3" aria-hidden="true" />}
                    </span>
                    <span>{t(`forms:options.supportNeeds.${need}`)}</span>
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
        <div className="space-y-5" data-testid="membership-step-4">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#D97716]">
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
          <div className="rounded-xl border border-[#D8E2DC] bg-[#F7F8F4] p-5 space-y-4">
            <h3 className="font-display text-sm font-extrabold text-[#174B3A]">
              {t('forms:reviewSummaryTitle')}
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="rounded-lg bg-white border border-[#E6EDE9] p-3.5 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold uppercase tracking-[0.08em] text-[#D97716]">01</span>
                  <button
                    type="button"
                    onClick={() => handleSelectStep(0)}
                    className="inline-flex items-center gap-1 font-semibold text-[#174B3A] hover:underline cursor-pointer"
                  >
                    <Pencil className="h-3 w-3" aria-hidden="true" />
                    <span>{t('forms:pagination.editSection')}</span>
                  </button>
                </div>
                <p className="font-semibold text-[#222C29]">{watchedValues.fullName}</p>
                <p className="text-[#4D5B56]">{watchedValues.email} · {watchedValues.district}</p>
                <p className="text-[#174B3A] font-medium">
                  {t(`forms:options.memberCategories.${watchedValues.memberCategory}`)}
                </p>
              </div>

              <div className="rounded-lg bg-white border border-[#E6EDE9] p-3.5 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold uppercase tracking-[0.08em] text-[#D97716]">02</span>
                  <button
                    type="button"
                    onClick={() => handleSelectStep(1)}
                    className="inline-flex items-center gap-1 font-semibold text-[#174B3A] hover:underline cursor-pointer"
                  >
                    <Pencil className="h-3 w-3" aria-hidden="true" />
                    <span>{t('forms:pagination.editSection')}</span>
                  </button>
                </div>
                <p className="font-semibold text-[#222C29]">
                  {watchedValues.schoolUniversity} ({watchedValues.graduationYear})
                </p>
                <p className="text-[#4D5B56]">{watchedValues.fieldOfStudy}</p>
                <p className="text-[#4D5B56] truncate">{watchedValues.skills}</p>
              </div>

              <div className="sm:col-span-2 rounded-lg bg-white border border-[#E6EDE9] p-3.5 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold uppercase tracking-[0.08em] text-[#D97716]">03</span>
                  <button
                    type="button"
                    onClick={() => handleSelectStep(2)}
                    className="inline-flex items-center gap-1 font-semibold text-[#174B3A] hover:underline cursor-pointer"
                  >
                    <Pencil className="h-3 w-3" aria-hidden="true" />
                    <span>{t('forms:pagination.editSection')}</span>
                  </button>
                </div>
                <p className="font-semibold text-[#222C29]">{watchedValues.careerGoal}</p>
                <p className="text-[#174B3A]">{t(`forms:options.pillars.${watchedValues.primaryPillar}`)}</p>
              </div>
            </div>
          </div>

          {/* Data Privacy Pledge Checkbox */}
          <div className="rounded-xl border border-[#D8E2DC] bg-[#ECF3EE] p-4 space-y-1.5">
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
                className="text-xs sm:text-sm leading-relaxed font-normal text-[#222C29] cursor-pointer"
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
