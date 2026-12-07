import { useMemo, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { Button } from '@/src/components/ui/button';
import { Checkbox } from '@/src/components/ui/checkbox';
import { Input, Textarea } from '@/src/components/ui/input';
import { Label } from '@/src/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/src/components/ui/select';
import { createMemberOnboardingSchema } from '@/src/schemas/forms';
import {
  getRwandaCells,
  getRwandaSectors,
  resolveRwandaLocation,
  RWANDA_DISTRICTS,
} from '@/src/data/rwandaLocations';
import { FormStepActions, FormStepHeader, type FormStepMeta } from '@/src/components/forms/FormPaginationControls';
import { clampStep } from '@/src/utils/formPagination';
import { memberApi } from '@/src/services/api';
import type { MemberProfile, PillarId, SupportNeedCode } from '@/src/types/foundation';
import type { z } from 'zod';

type OnboardingValues = z.infer<ReturnType<typeof createMemberOnboardingSchema>>;

const PILLARS: PillarId[] = [
  'youth-database',
  'youth-development',
  'leadership',
  'investment',
  'achievements',
];

const SUPPORT_NEEDS: SupportNeedCode[] = [
  'employment',
  'internship',
  'capital_investors',
  'leadership_academy',
  'ip_legal_protection',
  'holistic_mentorship',
];

interface OptionItem {
  value: string;
  label: string;
}

export function MemberOnboardingForm({
  token,
  member,
  onComplete,
}: {
  token: string;
  member: MemberProfile;
  onComplete: (member: MemberProfile) => void;
}) {
  const { t, i18n } = useTranslation(['dashboard', 'forms', 'common', 'navigation']);
  const schema = useMemo(
    () => createMemberOnboardingSchema(t, member.role),
    [t, member.role, i18n.language]
  );
  const ageGroups = t('forms:options.ageGroups', { returnObjects: true }) as OptionItem[];
  const educationLevels = t('forms:options.educationLevels', { returnObjects: true }) as OptionItem[];
  const steps = t(
    `forms:steps.${member.role === 'mentor' ? 'mentorOnboarding' : 'memberOnboarding'}`,
    { returnObjects: true }
  ) as FormStepMeta[];
  const fieldsByStep = member.role === 'mentor'
    ? [
        ['fullName', 'phone', 'district', 'sector', 'cell', 'headline', 'bio', 'mentorOrganization'],
        ['mentorExpertise', 'mentorExperience', 'mentorAvailability', 'motivation'],
        ['consentAccepted'],
      ] as const
    : [
        ['fullName', 'phone', 'district', 'sector', 'cell', 'ageGroup', 'educationLevel', 'schoolUniversity', 'fieldOfStudy', 'graduationYear', 'headline', 'bio'],
        ['careerGoal', 'skills', 'achievementsSummary', 'primaryPillar', 'supportNeeds', 'motivation'],
        ['consentAccepted'],
      ] as const;
  const [step, setStep] = useState(0);
  const [highestStep, setHighestStep] = useState(0);
  const initialLocation = resolveRwandaLocation(
    member.district,
    member.sector,
    member.cell
  );
  const {
    register,
    control,
    handleSubmit,
    trigger,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<OnboardingValues>({
    resolver: zodResolver(schema),
    mode: 'onTouched',
    shouldFocusError: false,
    defaultValues: {
      fullName: member.fullName || '',
      phone: member.phone || '',
      district: initialLocation.district,
      sector: initialLocation.sector,
      cell: initialLocation.cell,
      ageGroup: member.ageGroup || '',
      educationLevel: member.educationLevel || '',
      schoolUniversity: member.schoolUniversity || '',
      fieldOfStudy: member.fieldOfStudy || '',
      graduationYear: member.graduationYear || '',
      headline: member.headline || '',
      bio: member.bio || '',
      careerGoal: member.careerGoal || '',
      skills: member.skills.join(', '),
      achievementsSummary: member.achievementsSummary || '',
      primaryPillar: member.primaryPillar || 'youth-database',
      supportNeeds: member.supportNeeds || [],
      motivation: member.motivation || '',
      mentorExpertise: member.mentorExpertise || '',
      mentorExperience: member.mentorExperience || '',
      mentorAvailability: member.mentorAvailability || '',
      mentorOrganization: member.mentorOrganization || '',
      consentAccepted: false,
    },
  });
  const selectedDistrict = watch('district');
  const selectedSector = watch('sector');
  const sectorOptions = useMemo(
    () => getRwandaSectors(selectedDistrict),
    [selectedDistrict]
  );
  const cellOptions = useMemo(
    () => getRwandaCells(selectedDistrict, selectedSector),
    [selectedDistrict, selectedSector]
  );
  const totalSteps = steps.length || fieldsByStep.length;
  const handleNext = async () => {
    const fields = [...fieldsByStep[step]] as Array<keyof OnboardingValues>;
    if (!(await trigger(fields))) return;
    const nextStep = clampStep(step + 1, totalSteps);
    setStep(nextStep);
    setHighestStep((current) => Math.max(current, nextStep));
  };
  const handlePrev = () => setStep((current) => clampStep(current - 1, totalSteps));
  const navigateStep = async (target: number) => {
    const nextStep = clampStep(target, totalSteps);
    if (nextStep <= step) {
      setStep(nextStep);
      return;
    }
    for (let index = step; index < nextStep; index += 1) {
      const fields = [...fieldsByStep[index]] as Array<keyof OnboardingValues>;
      if (!(await trigger(fields))) return;
    }
    setStep(nextStep);
    setHighestStep((current) => Math.max(current, nextStep));
  };

  const submitProfile = async (values: OnboardingValues) => {
    try {
      const roleDetails =
        member.role === 'mentor'
          ? {
              mentorExpertise: values.mentorExpertise?.trim() || '',
              mentorExperience: values.mentorExperience?.trim() || '',
              mentorAvailability: values.mentorAvailability?.trim() || '',
              mentorOrganization: values.mentorOrganization?.trim() || '',
            }
          : {
              ageGroup: values.ageGroup || '',
              educationLevel: values.educationLevel || '',
              schoolUniversity: values.schoolUniversity?.trim() || '',
              fieldOfStudy: values.fieldOfStudy?.trim() || '',
              graduationYear: values.graduationYear?.trim() || '',
              careerGoal: values.careerGoal?.trim() || '',
              skills: (values.skills || '')
                .split(',')
                .map((skill) => skill.trim())
                .filter(Boolean),
              achievementsSummary: values.achievementsSummary?.trim() || '',
              primaryPillar: values.primaryPillar || 'youth-database',
              supportNeeds: values.supportNeeds || [],
            };

      const response = await memberApi.updateProfile(token, {
        fullName: values.fullName,
        phone: values.phone,
        district: values.district,
        sector: values.sector,
        cell: values.cell,
        headline: values.headline,
        bio: values.bio,
        motivation: values.motivation,
        ...roleDetails,
        onboardingComplete: true,
        onboardingConsentAccepted: true,
      });
      onComplete(response.member);
      toast.success(t('forms:success.profileUpdated'));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t('common:errorLoading'));
    }
  };

  const inputClassName =
    'h-12 rounded-xl border-[#D8E3DB] bg-white transition-shadow focus-visible:ring-2 focus-visible:ring-[#3DDC84]/50';
  const textareaClassName =
    'min-h-28 rounded-xl border-[#D8E3DB] bg-white transition-shadow focus-visible:ring-2 focus-visible:ring-[#3DDC84]/50';

  return (
    <form className="form-motion-in space-y-6" onSubmit={handleSubmit(submitProfile)} noValidate>
      <FormStepHeader
        steps={steps}
        currentStep={step}
        highestVisitedStep={highestStep}
        onSelectStep={(nextStep) => void navigateStep(nextStep)}
      />
      {step === 0 && <section className="form-section-card">
        <div className="mb-5 flex items-center gap-3">
          <span className="form-section-number">01</span>
          <h2 className="font-display text-lg font-bold text-[#174B3A]">
            {member.role === 'mentor'
              ? t('forms:sections.onboardingMentorIdentity')
              : t('forms:sections.onboardingBackground')}
          </h2>
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="onboarding-name">{t('forms:labels.fullName')}</Label>
            <Input id="onboarding-name" autoComplete="name" className={inputClassName} {...register('fullName')} />
            {errors.fullName && <p className="text-sm text-destructive">{errors.fullName.message}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="onboarding-phone">{t('forms:labels.phone')}</Label>
            <Input id="onboarding-phone" type="tel" autoComplete="tel" className={inputClassName} {...register('phone')} />
            {errors.phone && <p className="text-sm text-destructive">{errors.phone.message}</p>}
          </div>
          <Controller
            control={control}
            name="district"
            render={({ field }) => (
              <div className="space-y-2">
                <Label htmlFor="onboarding-district">{t('forms:labels.district')}</Label>
                <Select
                  value={field.value}
                  onValueChange={(value) => {
                    field.onChange(value);
                    setValue('sector', '');
                    setValue('cell', '');
                  }}
                >
                  <SelectTrigger id="onboarding-district" className={inputClassName}>
                    <SelectValue placeholder={t('forms:placeholders.districtSelect')} />
                  </SelectTrigger>
                  <SelectContent>
                    {RWANDA_DISTRICTS.map((district) => (
                      <SelectItem key={district} value={district}>
                        {district}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.district && <p className="text-sm text-destructive">{errors.district.message}</p>}
              </div>
            )}
          />
          <Controller
            control={control}
            name="sector"
            render={({ field }) => (
              <div className="space-y-2">
                <Label htmlFor="onboarding-sector">{t('forms:labels.sector')}</Label>
                <Select
                  value={field.value}
                  onValueChange={(value) => {
                    field.onChange(value);
                    setValue('cell', '');
                  }}
                  disabled={!selectedDistrict}
                >
                  <SelectTrigger id="onboarding-sector" className={inputClassName}>
                    <SelectValue placeholder={t('forms:placeholders.sectorSelect')} />
                  </SelectTrigger>
                  <SelectContent>
                    {sectorOptions.map((sector) => (
                      <SelectItem key={sector} value={sector}>
                        {sector}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.sector && <p className="text-sm text-destructive">{errors.sector.message}</p>}
              </div>
            )}
          />
          <Controller
            control={control}
            name="cell"
            render={({ field }) => (
              <div className="space-y-2">
                <Label htmlFor="onboarding-cell">{t('forms:labels.cell')}</Label>
                <Select
                  value={field.value}
                  onValueChange={field.onChange}
                  disabled={!selectedSector}
                >
                  <SelectTrigger id="onboarding-cell" className={inputClassName}>
                    <SelectValue placeholder={t('forms:placeholders.cellSelect')} />
                  </SelectTrigger>
                  <SelectContent>
                    {cellOptions.map((cell) => (
                      <SelectItem key={cell} value={cell}>
                        {cell}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.cell && <p className="text-sm text-destructive">{errors.cell.message}</p>}
              </div>
            )}
          />
          {member.role === 'member' && (
            <>
          <Controller
            control={control}
            name="ageGroup"
            render={({ field }) => (
              <div className="space-y-2">
                <Label htmlFor="onboarding-age">{t('forms:labels.ageGroup')}</Label>
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger id="onboarding-age" className={inputClassName}>
                    <SelectValue placeholder={t('forms:errors.ageGroupRequired')} />
                  </SelectTrigger>
                  <SelectContent>
                    {ageGroups.map((option) => (
                      <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.ageGroup && <p className="text-sm text-destructive">{errors.ageGroup.message}</p>}
              </div>
            )}
          />
          <Controller
            control={control}
            name="educationLevel"
            render={({ field }) => (
              <div className="space-y-2">
                <Label htmlFor="onboarding-education">{t('forms:labels.educationLevel')}</Label>
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger id="onboarding-education" className={inputClassName}>
                    <SelectValue placeholder={t('forms:errors.educationRequired')} />
                  </SelectTrigger>
                  <SelectContent>
                    {educationLevels.map((option) => (
                      <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.educationLevel && <p className="text-sm text-destructive">{errors.educationLevel.message}</p>}
              </div>
            )}
          />
          <div className="space-y-2">
            <Label htmlFor="onboarding-school">{t('forms:labels.schoolUniversity')}</Label>
            <Input id="onboarding-school" className={inputClassName} {...register('schoolUniversity')} />
            {errors.schoolUniversity && <p className="text-sm text-destructive">{errors.schoolUniversity.message}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="onboarding-field">{t('forms:labels.fieldOfStudy')}</Label>
            <Input id="onboarding-field" className={inputClassName} {...register('fieldOfStudy')} />
            {errors.fieldOfStudy && <p className="text-sm text-destructive">{errors.fieldOfStudy.message}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="onboarding-year">{t('forms:labels.graduationYear')}</Label>
            <Input id="onboarding-year" inputMode="numeric" placeholder={t('forms:placeholders.graduationYear')} className={inputClassName} {...register('graduationYear')} />
            {errors.graduationYear && <p className="text-sm text-destructive">{errors.graduationYear.message}</p>}
          </div>
            </>
          )}
          {member.role === 'mentor' && (
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="onboarding-mentor-organization">{t('forms:labels.mentorOrganization')}</Label>
              <Input id="onboarding-mentor-organization" className={inputClassName} {...register('mentorOrganization')} />
              {errors.mentorOrganization && <p className="text-sm text-destructive">{errors.mentorOrganization.message}</p>}
            </div>
          )}
          <div className="space-y-2">
            <Label htmlFor="onboarding-headline">{t('forms:labels.headline')}</Label>
            <Input id="onboarding-headline" className={inputClassName} {...register('headline')} />
            {errors.headline && <p className="text-sm text-destructive">{errors.headline.message}</p>}
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="onboarding-bio">{t('forms:labels.bio')}</Label>
            <Textarea id="onboarding-bio" placeholder={t('forms:placeholders.bio')} className={textareaClassName} {...register('bio')} />
            {errors.bio && <p className="text-sm text-destructive">{errors.bio.message}</p>}
          </div>
        </div>
      </section>}

      {step === 1 && <section className="form-section-card">
        <div className="mb-5 flex items-center gap-3">
          <span className="form-section-number">02</span>
          <h2 className="font-display text-lg font-bold text-[#174B3A]">
            {member.role === 'mentor'
              ? t('forms:sections.onboardingMentorProfile')
              : t('forms:sections.onboardingInterests')}
          </h2>
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          {member.role === 'member' && (
            <>
          <div className="space-y-2">
            <Label htmlFor="onboarding-career">{t('forms:labels.careerGoal')}</Label>
            <Input id="onboarding-career" className={inputClassName} {...register('careerGoal')} />
            {errors.careerGoal && <p className="text-sm text-destructive">{errors.careerGoal.message}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="onboarding-skills">{t('forms:labels.skills')}</Label>
            <Input id="onboarding-skills" placeholder={t('forms:placeholders.skills')} className={inputClassName} {...register('skills')} />
            {errors.skills && <p className="text-sm text-destructive">{errors.skills.message}</p>}
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="onboarding-achievements">{t('forms:labels.achievementsSummary')}</Label>
            <Textarea id="onboarding-achievements" placeholder={t('forms:placeholders.achievementsSummary')} className={textareaClassName} {...register('achievementsSummary')} />
            {errors.achievementsSummary && <p className="text-sm text-destructive">{errors.achievementsSummary.message}</p>}
          </div>
          <Controller
            control={control}
            name="primaryPillar"
            render={({ field }) => (
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="onboarding-pillar">{t('forms:labels.primaryPillar')}</Label>
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger id="onboarding-pillar" className={inputClassName}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {PILLARS.map((pillar) => (
                      <SelectItem key={pillar} value={pillar}>{t(`navigation:pillars.${pillar}`)}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
          />
          <Controller
            control={control}
            name="supportNeeds"
            render={({ field }) => (
              <div className="space-y-3 sm:col-span-2">
                <Label>{t('forms:labels.supportNeeds')}</Label>
                <div className="grid gap-2 sm:grid-cols-2">
                  {SUPPORT_NEEDS.map((need) => {
                    const selectedNeeds = field.value || [];
                    const checked = selectedNeeds.includes(need);
                    return (
                      <label key={need} className="flex min-h-11 cursor-pointer items-start gap-3 rounded-xl border border-[#DDE7E0] bg-white p-3 text-sm text-[#3D4B43] transition-colors hover:border-[#3DDC84]">
                        <Checkbox
                          checked={checked}
                          onCheckedChange={(value) => {
                            field.onChange(
                              value === true
                                ? [...selectedNeeds, need]
                                : selectedNeeds.filter((item) => item !== need)
                            );
                          }}
                        />
                        <span className="min-w-0 break-words leading-5">
                          {t(`forms:options.supportNeeds.${need}`)}
                        </span>
                      </label>
                    );
                  })}
                </div>
                {errors.supportNeeds && <p className="text-sm text-destructive">{errors.supportNeeds.message}</p>}
              </div>
            )}
          />
            </>
          )}
          {member.role === 'mentor' && (
            <>
              <div className="space-y-2">
                <Label htmlFor="onboarding-mentor-expertise">{t('forms:labels.mentorExpertise')}</Label>
                <Input id="onboarding-mentor-expertise" className={inputClassName} {...register('mentorExpertise')} />
                {errors.mentorExpertise && <p className="text-sm text-destructive">{errors.mentorExpertise.message}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="onboarding-mentor-years">{t('forms:labels.mentorExperience')}</Label>
                <Input id="onboarding-mentor-years" className={inputClassName} {...register('mentorExperience')} />
                {errors.mentorExperience && <p className="text-sm text-destructive">{errors.mentorExperience.message}</p>}
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="onboarding-mentor-availability">{t('forms:labels.mentorAvailability')}</Label>
                <Input id="onboarding-mentor-availability" className={inputClassName} {...register('mentorAvailability')} />
                {errors.mentorAvailability && <p className="text-sm text-destructive">{errors.mentorAvailability.message}</p>}
              </div>
            </>
          )}
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="onboarding-motivation">{t('forms:labels.motivation')}</Label>
            <Textarea id="onboarding-motivation" placeholder={t('forms:placeholders.motivation')} className={textareaClassName} {...register('motivation')} />
            {errors.motivation && <p className="text-sm text-destructive">{errors.motivation.message}</p>}
          </div>
        </div>
      </section>}

      {step === totalSteps - 1 && <div className="form-section-card flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <Controller
          control={control}
          name="consentAccepted"
          render={({ field }) => (
            <div className="flex items-start gap-3">
              <Checkbox
                id="onboarding-consent"
                checked={field.value}
                onCheckedChange={(checked) => field.onChange(checked === true)}
              />
              <div className="min-w-0 flex-1 space-y-1">
                <Label htmlFor="onboarding-consent" className="cursor-pointer text-sm leading-6">
                  {t('forms:onboarding.consent')}
                </Label>
                {errors.consentAccepted && <p className="text-sm text-destructive">{errors.consentAccepted.message}</p>}
              </div>
            </div>
          )}
        />
      </div>}
      <FormStepActions
        currentStep={step}
        totalSteps={totalSteps}
        onPrev={handlePrev}
        onNext={() => void handleNext()}
        isSubmitting={isSubmitting}
        submitLabel={t('forms:onboarding.submit')}
      />
    </form>
  );
}
