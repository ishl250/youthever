import { useEffect, useMemo, useState } from 'react';
import { Controller, useForm, type FieldPath } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { CheckCircle2 } from 'lucide-react';
import { Input, Textarea } from '@/src/components/ui/input';
import { Label } from '@/src/components/ui/label';
import { Checkbox } from '@/src/components/ui/checkbox';
import {
  FormStepActions,
  FormStepHeader,
  type FormStepMeta,
} from '@/src/components/forms/FormPaginationControls';
import {
  createDirectInvolvementSchema,
} from '@/src/schemas/forms';
import { publicApi } from '@/src/services/api';
import { ApplicantChatPanel } from '@/src/components/chat/ApplicationChat';
import { clampStep, getDefaultCategoryForTrack } from '@/src/utils/formPagination';
import type { InvolvementTrack } from '@/src/types/foundation';
import type { z } from 'zod';

type DirectTrack = Exclude<InvolvementTrack, 'member'>;
type ApplicationValues = z.infer<ReturnType<typeof createDirectInvolvementSchema>>;

const DIRECT_APPLICATION_STEP_FIELDS: Record<
  DirectTrack,
  readonly (readonly FieldPath<ApplicationValues>[])[]
> = {
  mentor: [
    ['fullName', 'email', 'phone', 'district'],
    ['mentorExpertise', 'mentorExperience', 'mentorAvailability'],
    ['motivation', 'consentAccepted'],
  ],
  volunteer: [
    ['fullName', 'email', 'phone', 'district'],
    ['volunteerInterest', 'volunteerAvailability', 'skills'],
    ['motivation', 'consentAccepted'],
  ],
  partner: [
    ['fullName', 'email', 'phone', 'district'],
    ['organization', 'representativeRole', 'partnershipInterest'],
    ['motivation', 'consentAccepted'],
  ],
};

function getDefaultValues(track: DirectTrack): ApplicationValues {
  return {
    fullName: '',
    email: '',
    phone: '',
    district: '',
    track,
    organization: '',
    representativeRole: '',
    partnershipInterest: '',
    mentorExpertise: '',
    mentorExperience: '',
    mentorAvailability: '',
    volunteerInterest: '',
    volunteerAvailability: '',
    skills: '',
    motivation: '',
    consentAccepted: false,
  };
}

export function DirectInvolvementApplicationForm({ track }: { track: DirectTrack }) {
  const { t } = useTranslation(['forms', 'common']);
  const [submitted, setSubmitted] = useState<{
    id: string;
    applicantToken: string;
    fullName: string;
  } | null>(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [highestVisitedStep, setHighestVisitedStep] = useState(0);
  const schema = useMemo(() => createDirectInvolvementSchema(t, track), [t, track]);
  const stepsMeta = t('forms:steps.directApplication', { returnObjects: true }) as FormStepMeta[];
  const totalSteps = stepsMeta.length || 3;
  const {
    register,
    control,
    trigger,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ApplicationValues>({
    resolver: zodResolver(schema),
    mode: 'onTouched',
    defaultValues: getDefaultValues(track),
  });

  useEffect(() => {
    reset(getDefaultValues(track));
    setCurrentStep(0);
    setHighestVisitedStep(0);
    setSubmitted(null);
  }, [track, reset]);

  const handleNextStep = async () => {
    const fields = [...DIRECT_APPLICATION_STEP_FIELDS[track][currentStep]];
    if (!(await trigger(fields))) return;
    const next = clampStep(currentStep + 1, totalSteps);
    setCurrentStep(next);
    setHighestVisitedStep((previous) => Math.max(previous, next));
  };

  const handlePrevStep = () => {
    setCurrentStep((previous) => clampStep(previous - 1, totalSteps));
  };

  const handleSelectStep = (stepIndex: number) => {
    setCurrentStep(clampStep(stepIndex, totalSteps));
  };

  const submitApplication = async (values: ApplicationValues) => {
    try {
      const result = await publicApi.submitMembershipApplication({
        ...values,
        memberCategory: getDefaultCategoryForTrack(track),
        primaryPillar: 'youth-database',
        supportNeeds: [],
        consentAccepted: true,
      });
      setSubmitted({
        id: result.id,
        applicantToken: result.applicantToken,
        fullName: values.fullName,
      });
      toast.success(t('forms:directApplication.successTitle'));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t('common:errorLoading'));
    }
  };

  if (submitted) {
    return (
      <div className="space-y-5">
        <div className="form-motion-in relative overflow-hidden rounded-[28px] border border-[#DDE7E0] bg-white p-7 text-center shadow-[0_24px_70px_-44px_rgba(23,75,58,0.42)] sm:p-10">
          <div className="form-success-orb" aria-hidden="true" />
          <CheckCircle2 className="relative mx-auto mb-4 h-14 w-14 text-[#14814A]" aria-hidden="true" />
          <h3 className="relative font-display text-2xl font-extrabold text-[#174B3A]">
            {t('forms:directApplication.successTitle')}
          </h3>
          <p className="relative mx-auto mt-3 max-w-xl text-sm leading-7 text-[#4B5A52] sm:text-base">
            {t('forms:directApplication.successDescription', {
              role: t(`forms:options.tracks.${track}`),
            })}
          </p>
          <p className="relative mt-5 inline-flex max-w-full break-all rounded-full bg-[#F1F6F2] px-4 py-2 text-sm font-bold text-[#174B3A]">
            {t('forms:directApplication.applicationId', { id: submitted.id })}
          </p>
          <p className="relative mt-3 text-xs text-[#64736B]">
            {t('forms:directApplication.nextSteps')}
          </p>
        </div>
        <ApplicantChatPanel
          applicationId={submitted.id}
          applicantToken={submitted.applicantToken}
          applicantName={submitted.fullName}
        />
      </div>
    );
  }

  const roleName = t(`forms:options.tracks.${track}`);
  const fieldClassName =
    'h-12 rounded-xl border-[#D8E3DB] bg-white transition-shadow focus-visible:ring-2 focus-visible:ring-[#3DDC84]/50';
  const textareaClassName =
    'min-h-28 rounded-xl border-[#D8E3DB] bg-white transition-shadow focus-visible:ring-2 focus-visible:ring-[#3DDC84]/50';

  return (
    <form
      className="form-motion-in space-y-6"
      onSubmit={handleSubmit(submitApplication)}
      onKeyDown={(event) => {
        if (
          event.key === 'Enter' &&
          currentStep < totalSteps - 1 &&
          (event.target as HTMLElement).tagName === 'INPUT'
        ) {
          event.preventDefault();
          void handleNextStep();
        }
      }}
      noValidate
    >
      <FormStepHeader
        steps={stepsMeta}
        currentStep={currentStep}
        highestVisitedStep={highestVisitedStep}
        onSelectStep={handleSelectStep}
      />

      {currentStep === 0 && (
        <div className="form-section-card form-stagger-1">
        <div className="mb-5 flex items-center gap-3">
          <span className="form-section-number">01</span>
          <h3 className="font-display text-lg font-bold text-[#174B3A]">
            {t('forms:sections.applicationContact')}
          </h3>
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="direct-full-name">{t('forms:labels.fullName')}</Label>
            <Input
              id="direct-full-name"
              autoComplete="name"
              placeholder={t('forms:placeholders.fullName')}
              className={fieldClassName}
              {...register('fullName')}
            />
            {errors.fullName && <p className="text-sm text-destructive">{errors.fullName.message}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="direct-email">{t('forms:labels.email')}</Label>
            <Input
              id="direct-email"
              type="email"
              autoComplete="email"
              placeholder={t('forms:placeholders.email')}
              className={fieldClassName}
              {...register('email')}
            />
            {errors.email && <p className="text-sm text-destructive">{errors.email.message}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="direct-phone">{t('forms:labels.phone')}</Label>
            <Input
              id="direct-phone"
              type="tel"
              autoComplete="tel"
              placeholder={t('forms:placeholders.phone')}
              className={fieldClassName}
              {...register('phone')}
            />
            {errors.phone && <p className="text-sm text-destructive">{errors.phone.message}</p>}
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="direct-district">{t('forms:labels.district')}</Label>
            <Input
              id="direct-district"
              autoComplete="address-level2"
              placeholder={t('forms:placeholders.district')}
              className={fieldClassName}
              {...register('district')}
            />
            {errors.district && <p className="text-sm text-destructive">{errors.district.message}</p>}
          </div>
        </div>
        </div>
      )}

      {currentStep === 1 && (
        <div className="form-section-card form-stagger-2">
        <div className="mb-5 flex items-center gap-3">
          <span className="form-section-number">02</span>
          <h3 className="font-display text-lg font-bold text-[#174B3A]">
            {t('forms:sections.applicationRoleDetails', { role: roleName })}
          </h3>
        </div>

        {track === 'mentor' && (
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="mentor-expertise">{t('forms:labels.mentorExpertise')}</Label>
              <Input
                id="mentor-expertise"
                placeholder={t('forms:placeholders.mentorExpertise')}
                className={fieldClassName}
                {...register('mentorExpertise')}
              />
              {errors.mentorExpertise && <p className="text-sm text-destructive">{errors.mentorExpertise.message}</p>}
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="mentor-experience">{t('forms:labels.mentorExperience')}</Label>
              <Textarea
                id="mentor-experience"
                placeholder={t('forms:placeholders.mentorExperience')}
                className={textareaClassName}
                {...register('mentorExperience')}
              />
              {errors.mentorExperience && <p className="text-sm text-destructive">{errors.mentorExperience.message}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="mentor-availability">{t('forms:labels.mentorAvailability')}</Label>
              <Input
                id="mentor-availability"
                placeholder={t('forms:placeholders.mentorAvailability')}
                className={fieldClassName}
                {...register('mentorAvailability')}
              />
              {errors.mentorAvailability && <p className="text-sm text-destructive">{errors.mentorAvailability.message}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="mentor-organization">{t('forms:labels.mentorOrganization')}</Label>
              <Input
                id="mentor-organization"
                placeholder={t('forms:placeholders.mentorOrganization')}
                className={fieldClassName}
                {...register('organization')}
              />
            </div>
          </div>
        )}

        {track === 'volunteer' && (
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="volunteer-interest">{t('forms:labels.volunteerInterest')}</Label>
              <Textarea
                id="volunteer-interest"
                placeholder={t('forms:placeholders.volunteerInterest')}
                className={textareaClassName}
                {...register('volunteerInterest')}
              />
              {errors.volunteerInterest && <p className="text-sm text-destructive">{errors.volunteerInterest.message}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="volunteer-availability">{t('forms:labels.volunteerAvailability')}</Label>
              <Input
                id="volunteer-availability"
                placeholder={t('forms:placeholders.volunteerAvailability')}
                className={fieldClassName}
                {...register('volunteerAvailability')}
              />
              {errors.volunteerAvailability && <p className="text-sm text-destructive">{errors.volunteerAvailability.message}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="volunteer-skills">{t('forms:labels.skills')}</Label>
              <Input
                id="volunteer-skills"
                placeholder={t('forms:placeholders.skills')}
                className={fieldClassName}
                {...register('skills')}
              />
              {errors.skills && <p className="text-sm text-destructive">{errors.skills.message}</p>}
            </div>
          </div>
        )}

        {track === 'partner' && (
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="partner-organization">{t('forms:labels.organization')}</Label>
              <Input
                id="partner-organization"
                placeholder={t('forms:placeholders.organization')}
                className={fieldClassName}
                {...register('organization')}
              />
              {errors.organization && <p className="text-sm text-destructive">{errors.organization.message}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="partner-role">{t('forms:labels.representativeRole')}</Label>
              <Input
                id="partner-role"
                placeholder={t('forms:placeholders.representativeRole')}
                className={fieldClassName}
                {...register('representativeRole')}
              />
              {errors.representativeRole && <p className="text-sm text-destructive">{errors.representativeRole.message}</p>}
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="partnership-interest">{t('forms:labels.partnershipInterest')}</Label>
              <Textarea
                id="partnership-interest"
                placeholder={t('forms:placeholders.partnershipInterest')}
                className={textareaClassName}
                {...register('partnershipInterest')}
              />
              {errors.partnershipInterest && <p className="text-sm text-destructive">{errors.partnershipInterest.message}</p>}
            </div>
          </div>
        )}
        </div>
      )}

      {currentStep === 2 && (
        <div className="form-section-card form-stagger-3">
        <div className="mb-5 flex items-center gap-3">
          <span className="form-section-number">03</span>
          <h3 className="font-display text-lg font-bold text-[#174B3A]">
            {t('forms:sections.applicationMotivation')}
          </h3>
        </div>
        <div className="space-y-2">
          <Label htmlFor="direct-motivation">{t('forms:labels.motivation')}</Label>
          <Textarea
            id="direct-motivation"
            placeholder={t('forms:placeholders.motivation')}
            className={textareaClassName}
            {...register('motivation')}
          />
          {errors.motivation && <p className="text-sm text-destructive">{errors.motivation.message}</p>}
        </div>
        <Controller
          control={control}
          name="consentAccepted"
          render={({ field }) => (
            <div className="mt-5 flex items-start gap-3 rounded-2xl border border-[#DDE7E0] bg-white/80 p-4">
              <Checkbox
                id="direct-consent"
                checked={field.value}
                onCheckedChange={field.onChange}
                className="mt-0.5"
              />
              <div className="min-w-0 flex-1 space-y-1">
                <Label htmlFor="direct-consent" className="cursor-pointer text-sm leading-6">
                  {t('forms:labels.consent')}
                </Label>
                {errors.consentAccepted && (
                  <p className="text-sm text-destructive">{errors.consentAccepted.message}</p>
                )}
              </div>
            </div>
          )}
        />
        </div>
      )}

      <p className="max-w-md text-xs leading-5 text-[#64736B]">
        {t('forms:directApplication.description', { role: roleName })}
      </p>
      <FormStepActions
        currentStep={currentStep}
        totalSteps={totalSteps}
        onPrev={handlePrevStep}
        onNext={() => void handleNextStep()}
        isSubmitting={isSubmitting}
        submitLabel={t('forms:directApplication.submit', { role: roleName })}
      />
    </form>
  );
}
