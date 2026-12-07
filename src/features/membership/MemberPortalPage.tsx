import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import {
  ArrowRight,
  Award,
  Camera,
  CheckCircle2,
  Download,
  FileText,
  Lock,
  Plus,
  RefreshCw,
  ShieldCheck,
  Trash2,
  Upload,
} from 'lucide-react';
import { PageHero } from '@/src/components/sections/PageHero';
import { MemberOnboardingForm } from '@/src/components/forms/MemberOnboardingForm';
import { Button } from '@/src/components/ui/button';
import { Checkbox } from '@/src/components/ui/checkbox';
import { Input, Textarea } from '@/src/components/ui/input';
import { Label } from '@/src/components/ui/label';
import { Switch } from '@/src/components/ui/switch';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/src/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/src/components/ui/tabs';
import { ResponsiveImage } from '@/src/components/ui/ResponsiveImage';
import {
  FormStepActions,
  FormStepHeader,
  ListPaginationBar,
  type FormStepMeta,
} from '@/src/components/forms/FormPaginationControls';
import { useAuth } from '@/src/app/authContext';
import { usePublicBootstrap } from '@/src/hooks/useFoundationData';
import { useDocumentMeta } from '@/src/hooks/useDocumentMeta';
import { createLoginSchema, createMemberRegisterSchema } from '@/src/schemas/forms';
import { ApiError, memberApi } from '@/src/services/api';
import { getLocalizedText } from '@/src/utils/cmsHelpers';
import {
  clampStep,
  MEMBER_REGISTER_STEP_FIELDS,
  paginateItems,
} from '@/src/utils/formPagination';
import type {
  Language,
  MemberDocument,
  MemberAttendanceRecord,
  MemberProfile,
  MemberVisibility,
  PillarId,
} from '@/src/types/foundation';

const TECH_IMG = '/src/assets/images/youth_tech_innovation_1795455207660.jpg';

const PILLAR_OPTIONS: PillarId[] = [
  'youth-database',
  'youth-development',
  'leadership',
  'investment',
  'achievements',
];

interface MemberRegisterValues {
  fullName: string;
  email: string;
  password: string;
  role: 'member' | 'mentor';
  phone: string;
  district: string;
  consentAccepted: boolean;
}

export function MemberPortalPage() {
  const { t, i18n } = useTranslation(['dashboard', 'forms', 'common', 'navigation']);
  const lang = (i18n.language === 'rw' ? 'rw' : 'en') as Language;
  const { memberToken, memberProfile, memberRestoring, setMemberSession } = useAuth();
  const { data: bootstrapData, refetch: refetchBootstrap } = usePublicBootstrap();
  const restoringSession = memberRestoring;
  const [refreshingDashboard, setRefreshingDashboard] = useState(false);
  const [dashboardRefreshNonce, setDashboardRefreshNonce] = useState(0);

  useDocumentMeta({
    title: t('dashboard:member.title'),
    description: t('dashboard:member.subtitle'),
  });

  useEffect(() => {
    if (!memberToken) return;
    let active = true;
    memberApi
      .getMe(memberToken)
      .then((result) => {
        if (!active) return;
        setMemberSession(memberToken, result.member);
      })
      .catch((error: unknown) => {
        if (active && error instanceof ApiError && error.status === 401) {
          setMemberSession(null, null);
        }
      });
    return () => {
      active = false;
    };
  }, [memberToken]);

  const refreshDashboard = async () => {
    if (!memberToken || refreshingDashboard) return;
    setRefreshingDashboard(true);
    try {
      const result = await memberApi.getMe(memberToken);
      setMemberSession(memberToken, result.member);
      setDashboardRefreshNonce((value) => value + 1);
      void refetchBootstrap();
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        setMemberSession(null, null);
      } else {
        toast.error(error instanceof Error ? error.message : t('common:errorLoading'));
      }
    } finally {
      setRefreshingDashboard(false);
    }
  };

  const handleMemberSignOut = async () => {
    try {
      await memberApi.logout();
    } catch {
      // Clear the local session even if the server session already expired.
    } finally {
      setMemberSession(null, null);
    }
  };

  if (restoringSession && !memberToken) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-[#F6F8F5]">
        <p className="text-sm text-[#4B5A52]">{t('common:loading')}</p>
      </div>
    );
  }

  if (!memberToken || !memberProfile) {
    return (
      <div>
        <PageHero
          kicker={t('dashboard:member.kicker')}
          title={t('dashboard:member.title')}
          subtitle={t('dashboard:member.subtitle')}
          backgroundImage={TECH_IMG}
          breadcrumbs={[{ label: t('navigation:memberPortal') }]}
        />
        <section className="py-14 lg:py-20 bg-[#F6F8F5]">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <MemberAuthLayout onSuccess={(token, member) => setMemberSession(token, member)} />
          </div>
        </section>
      </div>
    );
  }

  if (!memberProfile.onboardingComplete) {
    const roleLabel = t(`forms:options.tracks.${memberProfile.role}`);
    return (
      <div>
        <PageHero
          kicker={roleLabel}
          title={t('forms:onboarding.title')}
          subtitle={t('forms:onboarding.description')}
          backgroundImage={TECH_IMG}
          breadcrumbs={[{ label: t('navigation:memberPortal') }]}
        />
        <section className="bg-[#F6F8F5] py-10 lg:py-14">
          <div className="mx-auto max-w-4xl space-y-6 px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col gap-4 rounded-[24px] border border-[#DDE7E0] bg-white p-5 shadow-[0_24px_70px_-56px_rgba(23,75,58,0.65)] sm:flex-row sm:items-center sm:justify-between sm:p-6">
              <div className="flex items-start gap-3">
                <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#14814A]" aria-hidden="true" />
                <div>
                  <p className="font-display font-bold text-[#174B3A]">
                    {t(`dashboard:member.${memberProfile.role === 'mentor' ? 'mentorTitle' : 'title'}`)}
                  </p>
                  <p className="mt-1 text-sm leading-6 text-[#4B5A52]">
                    {t('forms:onboarding.description')}
                  </p>
                </div>
              </div>
              <Button variant="outline" size="sm" onClick={() => void handleMemberSignOut()}>
                {t('dashboard:member.signOut')}
              </Button>
            </div>
            <MemberOnboardingForm
              token={memberToken}
              member={memberProfile}
              onComplete={(updated) => setMemberSession(memberToken, updated)}
            />
          </div>
        </section>
      </div>
    );
  }

  return (
    <div>
      <PageHero
        kicker={t(memberProfile.role === 'mentor' ? 'dashboard:member.mentorTitle' : 'dashboard:member.kicker')}
        title={memberProfile.fullName}
        subtitle={t(
          `dashboard:member.${memberProfile.role === 'mentor' ? 'mentorSubtitle' : 'portalSubtitle'}`,
          {
            headline: memberProfile.headline || t('dashboard:member.workspace.headlinePrompt'),
            district: memberProfile.district,
          }
        )}
        backgroundImage={TECH_IMG}
        breadcrumbs={[{ label: t('navigation:memberPortal') }]}
      />
      <section className="py-10 lg:py-14 bg-[#F6F8F5]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="rounded-2xl border border-[#DDE7E0] bg-[#F1F6F2] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <Lock className="h-5 w-5 text-[#174B3A] shrink-0 mt-0.5" aria-hidden="true" />
              <p className="text-xs sm:text-sm text-[#0B100D] leading-relaxed">
                {t('dashboard:member.privacyBanner')}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-xs font-semibold text-[#174B3A]">
                {t('dashboard:member.statusLabel')}: {t(`dashboard:member.statuses.${memberProfile.status}`)}
              </span>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => void refreshDashboard()}
                disabled={refreshingDashboard}
              >
                <RefreshCw
                  className={`h-4 w-4 ${refreshingDashboard ? 'animate-spin' : ''}`}
                  aria-hidden="true"
                />
                <span>{t('common:refresh')}</span>
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => void handleMemberSignOut()}
              >
                {t('dashboard:member.signOut')}
              </Button>
            </div>
          </div>

          <MemberWorkspace
            token={memberToken}
            member={memberProfile}
            opportunities={bootstrapData?.opportunities || []}
            lang={lang}
            refreshKey={dashboardRefreshNonce}
            onUpdated={(updated) => {
              setMemberSession(memberToken, updated);
              void refetchBootstrap();
            }}
          />
        </div>
      </section>
    </div>
  );
}

function MemberAuthLayout({
  onSuccess,
}: {
  onSuccess: (token: string, member: MemberProfile) => void;
}) {
  const { t, i18n } = useTranslation(['dashboard', 'forms', 'common']);
  const loginSchema = useMemo(() => createLoginSchema(t), [t, i18n.language]);
  const registerSchema = useMemo(() => createMemberRegisterSchema(t), [t, i18n.language]);
  const pledgeItems = t('dashboard:member.portalPledgeItems', { returnObjects: true }) as string[];
  const registerSteps = t('forms:steps.memberRegister', { returnObjects: true }) as FormStepMeta[];

  const [regStep, setRegStep] = useState(0);
  const [regHighestStep, setRegHighestStep] = useState(0);

  const loginForm = useForm<{ email: string; password: string }>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const registerForm = useForm<MemberRegisterValues>({
    resolver: zodResolver(registerSchema),
    mode: 'onTouched',
    defaultValues: {
      fullName: '',
      email: '',
      password: '',
      role: 'member',
      phone: '',
      district: '',
      consentAccepted: false,
    },
  });

  const totalRegSteps = registerSteps.length || 2;

  const handleRegNext = async () => {
    const fields = [...MEMBER_REGISTER_STEP_FIELDS[regStep]] as Array<keyof MemberRegisterValues>;
    const valid = await registerForm.trigger(fields);
    if (!valid) return;
    const next = clampStep(regStep + 1, totalRegSteps);
    setRegStep(next);
    setRegHighestStep((prev) => Math.max(prev, next));
  };

  const handleRegPrev = () => {
    setRegStep((prev) => clampStep(prev - 1, totalRegSteps));
  };

  const onLogin = async (values: { email: string; password: string }) => {
    try {
      const res = await memberApi.login(values);
      onSuccess(res.token, res.member);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t('common:errorLoading'));
    }
  };

  const onRegister = async (values: MemberRegisterValues) => {
    try {
      const res = await memberApi.register(values);
      onSuccess(res.token, res.member);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t('common:errorLoading'));
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
      {/* Left Institutional Pledge Card matching Home page */}
      <aside className="lg:col-span-5 rounded-[28px] bg-[#174B3A] text-white p-7 shadow-[0_28px_70px_-46px_rgba(23,75,58,0.8)] sm:p-8 space-y-6">
        <div className="aspect-[16/10] rounded-xl overflow-hidden border border-white/15 bg-[#0E3628]">
          <ResponsiveImage
            src={TECH_IMG}
            alt={t('dashboard:member.title')}
            fallbackTitle={t('dashboard:member.title')}
            loading="lazy"
            className="w-full h-full object-cover"
          />
        </div>

        <div className="space-y-3">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#16A34A]">
            {t('dashboard:member.kicker')}
          </p>
          <h2 className="font-display text-2xl font-extrabold text-white leading-tight">
            {t('dashboard:member.portalPledgeTitle')}
          </h2>
          <ul className="space-y-3 pt-1">
            {pledgeItems.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2.5 text-sm text-white/85 leading-relaxed">
                <CheckCircle2 className="h-4 w-4 text-[#16A34A] shrink-0 mt-1" aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="pt-5 border-t border-white/15 space-y-3">
          <p className="text-xs text-white/80">{t('dashboard:member.notMemberYet')}</p>
          <Button
            asChild
            variant="outline"
            className="w-full rounded-xl border-white/50 text-white hover:bg-white/15 hover:text-white"
          >
            <Link to="/get-involved">
              <span>{t('dashboard:member.applyHere')}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </Button>
        </div>
      </aside>

      {/* Right Sign In / Register Card */}
      <div className="form-panel relative overflow-hidden lg:col-span-7 rounded-[28px] border border-[#DDE7E0] bg-white p-5 shadow-[0_28px_80px_-60px_rgba(23,75,58,0.65)] sm:p-8 lg:p-10">
        <Tabs defaultValue="signin">
          <TabsList className="w-full grid grid-cols-2 mb-8 rounded-xl bg-[#F6F8F5] p-1.5 border border-[#DDE7E0]">
            <TabsTrigger value="signin" className="rounded-lg">
              {t('dashboard:member.signInTab')}
            </TabsTrigger>
            <TabsTrigger value="register" className="rounded-lg">
              {t('dashboard:member.registerTab')}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="signin">
            <form
              data-testid="member-login-form"
              onSubmit={loginForm.handleSubmit(onLogin)}
              noValidate
              className="form-motion-in space-y-5"
            >
              <div className="space-y-1.5">
                <Label htmlFor="m-login-email">{t('forms:labels.email')}</Label>
                <Input
                  id="m-login-email"
                  type="email"
                  placeholder={t('forms:placeholders.email')}
                  aria-invalid={Boolean(loginForm.formState.errors.email)}
                  {...loginForm.register('email')}
                />
                {loginForm.formState.errors.email && (
                  <p role="alert" className="text-xs text-red-700 font-medium">
                    {loginForm.formState.errors.email.message}
                  </p>
                )}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="m-login-pass">{t('forms:labels.password')}</Label>
                <Input
                  id="m-login-pass"
                  type="password"
                  aria-invalid={Boolean(loginForm.formState.errors.password)}
                  {...loginForm.register('password')}
                />
                {loginForm.formState.errors.password && (
                  <p role="alert" className="text-xs text-red-700 font-medium">
                    {loginForm.formState.errors.password.message}
                  </p>
                )}
              </div>
              <Button
                type="submit"
                variant="accent"
                size="lg"
                className="w-full rounded-xl"
                disabled={loginForm.formState.isSubmitting}
              >
                <span>{t('dashboard:member.signInTab')}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </form>
          </TabsContent>

          <TabsContent value="register">
            <form
              data-testid="member-register-form"
              onSubmit={registerForm.handleSubmit(onRegister)}
              onKeyDown={(e) => {
                if (
                  e.key === 'Enter' &&
                  regStep < totalRegSteps - 1 &&
                  (e.target as HTMLElement)?.tagName === 'INPUT'
                ) {
                  e.preventDefault();
                  void handleRegNext();
                }
              }}
              noValidate
              className="form-motion-in space-y-6"
            >
              <FormStepHeader
                steps={registerSteps}
                currentStep={regStep}
                highestVisitedStep={regHighestStep}
                onSelectStep={(idx) => setRegStep(clampStep(idx, totalRegSteps))}
              />

              {/* PAGE 1: Account Credentials & Contact */}
              {regStep === 0 && (
                <div className="space-y-4" data-testid="member-reg-step-1">
                  <div className="space-y-1.5">
                    <Label htmlFor="m-reg-name">{t('forms:labels.fullName')}</Label>
                    <Input
                      id="m-reg-name"
                      placeholder={t('forms:placeholders.fullName')}
                      aria-invalid={Boolean(registerForm.formState.errors.fullName)}
                      {...registerForm.register('fullName')}
                    />
                    {registerForm.formState.errors.fullName && (
                      <p role="alert" className="text-xs text-red-700 font-medium">
                        {registerForm.formState.errors.fullName.message}
                      </p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label htmlFor="m-reg-email">{t('forms:labels.email')}</Label>
                      <Input
                        id="m-reg-email"
                        type="email"
                        placeholder={t('forms:placeholders.email')}
                        aria-invalid={Boolean(registerForm.formState.errors.email)}
                        {...registerForm.register('email')}
                      />
                      {registerForm.formState.errors.email && (
                        <p role="alert" className="text-xs text-red-700 font-medium">
                          {registerForm.formState.errors.email.message}
                        </p>
                      )}
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="m-reg-pass">{t('forms:labels.password')}</Label>
                      <Input
                        id="m-reg-pass"
                        type="password"
                        aria-invalid={Boolean(registerForm.formState.errors.password)}
                        {...registerForm.register('password')}
                      />
                      {registerForm.formState.errors.password && (
                        <p role="alert" className="text-xs text-red-700 font-medium">
                          {registerForm.formState.errors.password.message}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="m-reg-role">{t('dashboard:member.accountRole')}</Label>
                    <Select
                      value={registerForm.watch('role')}
                      onValueChange={(value) => {
                        if (value === 'member' || value === 'mentor') {
                          registerForm.setValue('role', value, { shouldValidate: true });
                        }
                      }}
                    >
                      <SelectTrigger id="m-reg-role">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="member">{t('forms:options.tracks.member')}</SelectItem>
                        <SelectItem value="mentor">{t('forms:options.tracks.mentor')}</SelectItem>
                      </SelectContent>
                    </Select>
                    {registerForm.formState.errors.role && (
                      <p role="alert" className="text-xs text-red-700 font-medium">
                        {registerForm.formState.errors.role.message}
                      </p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label htmlFor="m-reg-phone">{t('forms:labels.phone')}</Label>
                      <Input
                        id="m-reg-phone"
                        placeholder={t('forms:placeholders.phone')}
                        aria-invalid={Boolean(registerForm.formState.errors.phone)}
                        {...registerForm.register('phone')}
                      />
                      {registerForm.formState.errors.phone && (
                        <p role="alert" className="text-xs text-red-700 font-medium">
                          {registerForm.formState.errors.phone.message}
                        </p>
                      )}
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="m-reg-dist">{t('forms:labels.district')}</Label>
                      <Input
                        id="m-reg-dist"
                        placeholder={t('forms:placeholders.district')}
                        aria-invalid={Boolean(registerForm.formState.errors.district)}
                        {...registerForm.register('district')}
                      />
                      {registerForm.formState.errors.district && (
                        <p role="alert" className="text-xs text-red-700 font-medium">
                          {registerForm.formState.errors.district.message}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* PAGE 2: Data Privacy & Protection */}
              {regStep === 1 && (
                <div className="form-section-card space-y-4" data-testid="member-reg-step-2">
                  <div className="space-y-2">
                    <h2 className="font-display text-lg font-bold text-[#174B3A]">
                      {t('forms:sections.accountPrivacy')}
                    </h2>
                    <p className="text-sm leading-6 text-[#4B5A52]">
                      {t('dashboard:member.registrationOnboardingNote')}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-[#DDE7E0] bg-[#F1F6F2] p-4 space-y-1.5">
                    <div className="flex items-start gap-3">
                      <Controller
                        name="consentAccepted"
                        control={registerForm.control}
                        render={({ field }) => (
                          <Checkbox
                            id="m-reg-consent"
                            checked={field.value}
                            onCheckedChange={(val) => field.onChange(val === true)}
                          />
                        )}
                      />
                      <Label
                        htmlFor="m-reg-consent"
                        className="text-xs sm:text-sm leading-relaxed font-normal text-[#0B100D] cursor-pointer"
                      >
                        {t('forms:labels.consent')}
                      </Label>
                    </div>
                    {registerForm.formState.errors.consentAccepted && (
                      <p role="alert" className="text-xs text-red-700 font-medium pl-8">
                        {registerForm.formState.errors.consentAccepted.message}
                      </p>
                    )}
                  </div>
                </div>
              )}

              <FormStepActions
                currentStep={regStep}
                totalSteps={totalRegSteps}
                onPrev={handleRegPrev}
                onNext={handleRegNext}
                isSubmitting={registerForm.formState.isSubmitting}
                submitLabel={t('forms:pagination.completeAccount')}
              />
            </form>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

function MemberWorkspace({
  token,
  member,
  opportunities,
  lang,
  refreshKey,
  onUpdated,
}: {
  token: string;
  member: MemberProfile;
  opportunities: Array<{ id: string; slug: string; title: { en: string; rw: string }; organization: string; deadline: string }>;
  lang: Language;
  refreshKey: number;
  onUpdated: (member: MemberProfile) => void;
}) {
  const { t } = useTranslation(['dashboard', 'forms', 'common', 'navigation']);
  const [saving, setSaving] = useState(false);
  const [attendance, setAttendance] = useState<MemberAttendanceRecord[]>([]);
  const [attendanceLoading, setAttendanceLoading] = useState(true);
  const [attendanceError, setAttendanceError] = useState('');
  const [attendanceRetry, setAttendanceRetry] = useState(0);
  const [attendanceNonce, setAttendanceNonce] = useState(0);
  const [attendancePage, setAttendancePage] = useState(1);

  const [fullName, setFullName] = useState(member.fullName);
  const [district, setDistrict] = useState(member.district);
  const [phone, setPhone] = useState(member.phone);
  const [headline, setHeadline] = useState(member.headline);
  const [bio, setBio] = useState(member.bio);
  const [schoolUniversity, setSchoolUniversity] = useState(member.schoolUniversity || '');
  const [fieldOfStudy, setFieldOfStudy] = useState(member.fieldOfStudy || '');
  const [graduationYear, setGraduationYear] = useState(member.graduationYear || '');
  const [careerGoal, setCareerGoal] = useState(member.careerGoal || '');
  const [primaryPillar, setPrimaryPillar] = useState<PillarId>(member.primaryPillar || 'youth-database');
  const [achievementsSummary, setAchievementsSummary] = useState(member.achievementsSummary || '');
  const [mentorExpertise, setMentorExpertise] = useState(member.mentorExpertise || '');
  const [mentorExperience, setMentorExperience] = useState(member.mentorExperience || '');
  const [mentorAvailability, setMentorAvailability] = useState(member.mentorAvailability || '');
  const [mentorOrganization, setMentorOrganization] = useState(member.mentorOrganization || '');
  const [intellectualPropertyNote, setIntellectualPropertyNote] = useState(
    member.intellectualPropertyNote || ''
  );

  const [newSkill, setNewSkill] = useState('');
  const [skills, setSkills] = useState<string[]>(member.skills);
  const [skillError, setSkillError] = useState('');

  const [education, setEducation] = useState(member.education);
  const [eduPage, setEduPage] = useState(1);
  const [eduError, setEduError] = useState('');
  const [eduForm, setEduForm] = useState({
    institution: '',
    qualification: '',
    fieldOfStudy: '',
    yearRange: '',
  });

  const [projects, setProjects] = useState(member.projects);
  const [projPage, setProjPage] = useState(1);
  const [projError, setProjError] = useState('');
  const [projForm, setProjForm] = useState({ title: '', role: '', summary: '', year: '' });

  const [certificates, setCertificates] = useState(member.certificates);
  const [certPage, setCertPage] = useState(1);
  const [certError, setCertError] = useState('');
  const [certForm, setCertForm] = useState({ name: '', organization: '', issuedAt: '' });

  const [appsPage, setAppsPage] = useState(1);
  const [visibility, setVisibility] = useState<MemberVisibility>(member.visibility);
  const [avatarUrl, setAvatarUrl] = useState(member.avatarUrl || '');
  const [documents, setDocuments] = useState<MemberDocument[]>(member.documents || []);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [uploadingDocument, setUploadingDocument] = useState(false);
  const [docTitle, setDocTitle] = useState('');
  const [docType, setDocType] = useState<MemberDocument['type']>('license');
  const [docFile, setDocFile] = useState<File | null>(null);

  useEffect(() => {
    let active = true;
    setAttendanceLoading(true);
    setAttendanceError('');
    memberApi.getAttendance(token)
      .then((response) => {
        if (active) setAttendance(response.attendance);
      })
      .catch((error: unknown) => {
        if (active) setAttendanceError(error instanceof Error ? error.message : t('common:errorLoading'));
      })
      .finally(() => {
        if (active) setAttendanceLoading(false);
      });
    return () => { active = false; };
  }, [token, attendanceRetry, attendanceNonce, refreshKey, t]);

  useEffect(() => {
    const refreshAttendance = () => {
      setAttendanceNonce((value) => value + 1);
    };
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') refreshAttendance();
    };
    window.addEventListener('focus', refreshAttendance);
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      window.removeEventListener('focus', refreshAttendance);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, []);

  const pagedMemberAttendance = paginateItems(attendance, attendancePage, 10);
  const employmentLabel = (status: MemberAttendanceRecord['employmentStatus']) => {
    const key = status === 'not-employed' ? 'notEmployed' : status === 'self-employed' ? 'selfEmployed' : status;
    return t(`forms:attendance.employmentOptions.${key}`);
  };

  const exportMemberAttendance = async () => {
    if (!attendance.length) {
      toast.error(t('dashboard:member.workspace.noAttendance'));
      return;
    }
    try {
      const [{ default: jsPDF }, { default: autoTable }] = await Promise.all([
        import('jspdf'),
        import('jspdf-autotable'),
      ]);
      const pdf = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
      autoTable(pdf, {
        head: [[
          t('forms:attendance.fullName'),
          t('forms:attendance.meeting'),
          t('forms:attendance.employmentStatus'),
          t('forms:attendance.phone'),
          t('dashboard:member.workspace.attendanceLocation'),
          t('dashboard:member.workspace.attendanceDate'),
        ]],
        body: attendance.map((record) => [
          record.fullName,
          record.meetingTitle || '',
          employmentLabel(record.employmentStatus),
          record.phone,
          record.location,
          record.date,
        ]),
        styles: { fontSize: 9, cellPadding: 3, overflow: 'linebreak' },
        headStyles: { fillColor: [23, 75, 58], textColor: [255, 255, 255] },
        alternateRowStyles: { fillColor: [236, 243, 238] },
        margin: { left: 12, right: 12 },
      });
      pdf.save(`YETF-member-attendance-${new Date().toISOString().slice(0, 10)}.pdf`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t('common:errorLoading'));
    }
  };

  const saveChanges = async (patch: Partial<MemberProfile>) => {
    setSaving(true);
    try {
      const res = await memberApi.updateProfile(token, patch);
      onUpdated(res.member);
      if (patch.phone) setAttendanceNonce((current) => current + 1);
      toast.success(t('forms:success.profileUpdated'));
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t('common:errorLoading'));
    } finally {
      setSaving(false);
    }
  };

  const toggleVisibility = (key: keyof MemberVisibility, val: boolean) => {
    const next = { ...visibility, [key]: val };
    setVisibility(next);
    void saveChanges({ visibility: next });
  };

  const uploadAvatar = async (file?: File) => {
    if (!file) return;
    setUploadingAvatar(true);
    try {
      const res = await memberApi.uploadFile(token, file, { kind: 'avatar' });
      setAvatarUrl(res.member.avatarUrl || '');
      onUpdated(res.member);
      toast.success(t('dashboard:member.workspace.profilePhotoUpdated'));
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t('common:errorLoading'));
    } finally {
      setUploadingAvatar(false);
    }
  };

  const uploadDocument = async () => {
    if (!docFile) {
      toast.error(t('dashboard:member.workspace.chooseDocument'));
      return;
    }
    setUploadingDocument(true);
    try {
      const res = await memberApi.uploadFile(token, docFile, {
        kind: 'document',
        title: docTitle.trim() || docFile.name,
        type: docType,
      });
      setDocuments(res.member.documents || []);
      setDocFile(null);
      setDocTitle('');
      onUpdated(res.member);
      toast.success(t('dashboard:member.workspace.documentUploaded'));
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t('common:errorLoading'));
    } finally {
      setUploadingDocument(false);
    }
  };

  const deleteDocument = async (document: MemberDocument) => {
    try {
      const res = await memberApi.deleteFile(token, document.publicId);
      setDocuments(res.member.documents || []);
      onUpdated(res.member);
      toast.success(t('dashboard:member.workspace.documentRemoved'));
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t('common:errorLoading'));
    }
  };

  const completionFields = [
    fullName,
    district,
    phone,
    headline,
    bio,
    schoolUniversity,
    fieldOfStudy,
    graduationYear,
    careerGoal,
    achievementsSummary,
    skills.length > 0,
    education.length > 0,
    projects.length > 0,
    documents.length > 0,
    Boolean(avatarUrl),
  ];
  const completion = Math.round(
    (completionFields.filter((value) => Boolean(value)).length / completionFields.length) * 100
  );

  const appliedOpps = opportunities.filter((o) => member.appliedOpportunityIds.includes(o.id));
  const pagedEducation = paginateItems(education, eduPage, 3);
  const pagedProjects = paginateItems(projects, projPage, 3);
  const pagedCertificates = paginateItems(certificates, certPage, 3);
  const pagedApps = paginateItems(appliedOpps, appsPage, 4);

  return (
    <div className="space-y-6">
      <section className="overflow-hidden rounded-[28px] border border-[#DDE7E0] bg-white shadow-[0_28px_80px_-60px_rgba(23,75,58,0.65)]">
        <div className="grid gap-6 p-6 sm:p-8 lg:grid-cols-[1fr_280px]">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-2xl bg-[#174B3A] text-white">
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt={member.fullName}
                  className="h-full w-full object-cover"
                  loading="lazy"
                  decoding="async"
                />
              ) : (
                <span className="flex h-full w-full items-center justify-center font-display text-3xl font-extrabold">
                  {member.fullName.charAt(0).toUpperCase()}
                </span>
              )}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#15803D]">
                {t(`dashboard:member.workspace.${member.role === 'mentor' ? 'mentorDashboardLabel' : 'dashboardLabel'}`)}
              </p>
              <h2 className="mt-1 font-display text-2xl font-extrabold text-[#174B3A]">
                {member.fullName}
              </h2>
              <p className="mt-1 text-sm text-[#4B5A52]">
                {member.headline || t('dashboard:member.workspace.headlinePrompt')}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <label className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-lg bg-[#174B3A] px-3 text-xs font-semibold text-white">
                  <Camera className="h-4 w-4" />
                  {uploadingAvatar
                    ? t('dashboard:member.workspace.uploading')
                    : t('dashboard:member.workspace.changePhoto')}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="sr-only"
                    disabled={uploadingAvatar}
                    onChange={(event) => {
                      void uploadAvatar(event.target.files?.[0]);
                      event.currentTarget.value = '';
                    }}
                  />
                </label>
                <span className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#F6F8F5] px-3 text-xs font-semibold text-[#174B3A]">
                  <ShieldCheck className="h-4 w-4" />
                  {t(`dashboard:member.statuses.${member.status}`)}
                </span>
              </div>
            </div>
          </div>
          <div className="rounded-xl bg-[#F6F8F5] p-4">
            <div className="flex items-center justify-between text-sm">
              <span className="font-semibold text-[#174B3A]">{t('dashboard:member.workspace.profileStrength')}</span>
              <span className="font-display text-lg font-extrabold text-[#15803D]">{completion}%</span>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-[#DDE7E0]">
              <div
                className="h-full rounded-full bg-[#15803D] transition-all"
                style={{ width: `${completion}%` }}
              />
            </div>
            <p className="mt-3 text-xs text-[#4B5A52]">
              {completion >= 80
                ? t('dashboard:member.workspace.strongProfile')
                : t('dashboard:member.workspace.profileTips')}
            </p>
            <div className="mt-4 grid grid-cols-3 gap-2 text-center">
              <div>
                <p className="font-display text-lg font-extrabold text-[#174B3A]">{skills.length}</p>
                <p className="text-[10px] uppercase tracking-wide text-[#4B5A52]">{t('dashboard:member.workspace.skills')}</p>
              </div>
              <div>
                <p className="font-display text-lg font-extrabold text-[#174B3A]">{projects.length}</p>
                <p className="text-[10px] uppercase tracking-wide text-[#4B5A52]">{t('dashboard:member.workspace.projects')}</p>
              </div>
              <div>
                <p className="font-display text-lg font-extrabold text-[#174B3A]">{documents.length}</p>
                <p className="text-[10px] uppercase tracking-wide text-[#4B5A52]">{t('dashboard:member.workspace.documentsShort')}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Tabs
        defaultValue="profile"
        onValueChange={(value) => {
          if (value === 'attendance') setAttendanceNonce((current) => current + 1);
        }}
        className="rounded-2xl border border-[#DDE7E0] bg-white p-6 sm:p-8"
      >
        <TabsList className="mb-6">
        <TabsTrigger value="profile">{t('dashboard:member.tabs.profile')}</TabsTrigger>
        <TabsTrigger value="credentials">{t('dashboard:member.tabs.credentials')}</TabsTrigger>
        <TabsTrigger value="portfolio">{t('dashboard:member.tabs.portfolio')}</TabsTrigger>
        <TabsTrigger value="privacy">{t('dashboard:member.tabs.privacy')}</TabsTrigger>
        <TabsTrigger value="applications">{t('dashboard:member.tabs.applications')}</TabsTrigger>
        <TabsTrigger value="attendance">{t('dashboard:member.tabs.attendance')}</TabsTrigger>
      </TabsList>

      <TabsContent value="profile" className="space-y-6 max-w-3xl">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="prof-name">{t('forms:labels.fullName')}</Label>
            <Input id="prof-name" value={fullName} onChange={(e) => setFullName(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="prof-dist">{t('forms:labels.district')}</Label>
            <Input id="prof-dist" value={district} onChange={(e) => setDistrict(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="prof-phone">{t('forms:labels.phone')}</Label>
            <Input id="prof-phone" value={phone} onChange={(e) => setPhone(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="prof-head">{t('forms:labels.headline')}</Label>
            <Input id="prof-head" value={headline} onChange={(e) => setHeadline(e.target.value)} />
          </div>
        </div>

        <div className="pt-4 border-t border-[#E6EDE9] space-y-4">
          <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#174B3A]">
            {t('dashboard:member.conceptNoteDatabaseTitle')}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="prof-school">{t('forms:labels.schoolUniversity')}</Label>
              <Input
                id="prof-school"
                value={schoolUniversity}
                onChange={(e) => setSchoolUniversity(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="prof-field">{t('forms:labels.fieldOfStudy')}</Label>
              <Input
                id="prof-field"
                value={fieldOfStudy}
                onChange={(e) => setFieldOfStudy(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="prof-grad">{t('forms:labels.graduationYear')}</Label>
              <Input
                id="prof-grad"
                value={graduationYear}
                onChange={(e) => setGraduationYear(e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="prof-goal">{t('forms:labels.careerGoal')}</Label>
              <Input
                id="prof-goal"
                value={careerGoal}
                onChange={(e) => setCareerGoal(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label>{t('forms:labels.primaryPillar')}</Label>
              <Select value={primaryPillar} onValueChange={(val) => setPrimaryPillar(val as PillarId)}>
                <SelectTrigger aria-label={t('forms:labels.primaryPillar')}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PILLAR_OPTIONS.map((p) => (
                    <SelectItem key={p} value={p}>
                      {t(`forms:options.pillars.${p}`)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="prof-ach">{t('forms:labels.achievementsSummary')}</Label>
            <Textarea
              id="prof-ach"
              rows={2}
              value={achievementsSummary}
              onChange={(e) => setAchievementsSummary(e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="prof-ip">{t('forms:labels.intellectualPropertyNote')}</Label>
            <Textarea
              id="prof-ip"
              rows={2}
              value={intellectualPropertyNote}
              onChange={(e) => setIntellectualPropertyNote(e.target.value)}
            />
          </div>
          {member.role === 'mentor' && (
            <div className="grid grid-cols-1 gap-4 border-t border-[#E6EDE9] pt-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="prof-mentor-expertise">{t('dashboard:member.workspace.mentorExpertise')}</Label>
                <Input
                  id="prof-mentor-expertise"
                  value={mentorExpertise}
                  onChange={(e) => setMentorExpertise(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="prof-mentor-experience">{t('dashboard:member.workspace.mentorExperience')}</Label>
                <Input
                  id="prof-mentor-experience"
                  value={mentorExperience}
                  onChange={(e) => setMentorExperience(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="prof-mentor-availability">{t('dashboard:member.workspace.mentorAvailability')}</Label>
                <Input
                  id="prof-mentor-availability"
                  value={mentorAvailability}
                  onChange={(e) => setMentorAvailability(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="prof-mentor-organization">{t('dashboard:member.workspace.mentorOrganization')}</Label>
                <Input
                  id="prof-mentor-organization"
                  value={mentorOrganization}
                  onChange={(e) => setMentorOrganization(e.target.value)}
                />
              </div>
            </div>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="prof-bio">{t('dashboard:member.workspace.bio')}</Label>
          <Textarea id="prof-bio" rows={3} value={bio} onChange={(e) => setBio(e.target.value)} />
        </div>

        <Button
          disabled={saving}
          onClick={() =>
            void saveChanges({
              fullName,
              district,
              phone,
              headline,
              bio,
              schoolUniversity: schoolUniversity.trim() || undefined,
              fieldOfStudy: fieldOfStudy.trim() || undefined,
              graduationYear: graduationYear.trim() || undefined,
              careerGoal: careerGoal.trim() || undefined,
              primaryPillar,
              achievementsSummary: achievementsSummary.trim() || undefined,
              intellectualPropertyNote: intellectualPropertyNote.trim() || undefined,
              ...(member.role === 'mentor'
                ? {
                    mentorExpertise: mentorExpertise.trim(),
                    mentorExperience: mentorExperience.trim(),
                    mentorAvailability: mentorAvailability.trim(),
                    mentorOrganization: mentorOrganization.trim(),
                  }
                : {}),
            })
          }
        >
          {saving ? t('common:submitting') : t('common:save')}
        </Button>
      </TabsContent>

      <TabsContent value="credentials" className="space-y-8">
        <div className="space-y-4">
          <h3 className="font-display text-lg font-bold text-[#0B100D]">{t('dashboard:member.workspace.skills')}</h3>
          <div className="flex flex-wrap gap-2">
            {skills.map((skill, idx) => (
              <span
                key={`${skill}-${idx}`}
                className="inline-flex items-center gap-1.5 rounded-md border border-[#DDE7E0] bg-[#F6F8F5] px-3 py-1 text-xs font-medium text-[#0B100D]"
              >
                {skill}
                <button
                  type="button"
                  aria-label={t('dashboard:member.workspace.removeItem', { item: skill })}
                  onClick={() => {
                    const next = skills.filter((_, i) => i !== idx);
                    setSkills(next);
                    void saveChanges({ skills: next });
                  }}
                  className="text-[#4B5A52] hover:text-red-700 cursor-pointer"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              </span>
            ))}
          </div>
          <div className="space-y-1.5 max-w-md">
            <div className="flex gap-2">
              <Input
                value={newSkill}
                onChange={(e) => {
                  setNewSkill(e.target.value);
                  if (skillError) setSkillError('');
                }}
                placeholder={t('dashboard:member.addSkill')}
              />
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  if (!newSkill.trim()) {
                    const msg = t('dashboard:member.validation.skillRequired');
                    setSkillError(msg);
                    toast.error(msg);
                    return;
                  }
                  const next = [...skills, newSkill.trim()];
                  setSkills(next);
                  setNewSkill('');
                  setSkillError('');
                  void saveChanges({ skills: next });
                }}
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>{t('dashboard:member.addSkill')}</span>
              </Button>
            </div>
            {skillError && (
              <p role="alert" className="text-xs text-red-700 font-medium">
                {skillError}
              </p>
            )}
          </div>
        </div>

        <div className="pt-6 border-t border-[#DDE7E0] space-y-4">
          <h3 className="font-display text-lg font-bold text-[#0B100D]">
            {t('forms:labels.educationLevel')}
          </h3>
          {pagedEducation.items.map((edu) => (
            <div
              key={edu.id}
              className="rounded-md border border-[#DDE7E0] p-4 flex items-center justify-between gap-4"
            >
              <div>
                <div className="font-semibold text-sm text-[#0B100D]">
                  {edu.qualification} · {edu.fieldOfStudy}
                </div>
                <div className="text-xs text-[#4B5A52]">
                  {edu.institution} ({edu.yearRange})
                </div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                aria-label={t('dashboard:member.workspace.deleteItem', { item: edu.institution })}
                onClick={() => {
                  const next = education.filter((e) => e.id !== edu.id);
                  setEducation(next);
                  void saveChanges({ education: next });
                }}
              >
                <Trash2 className="h-4 w-4 text-red-700" />
              </Button>
            </div>
          ))}
          <ListPaginationBar {...pagedEducation} onPageChange={setEduPage} />

          <div className="space-y-2 pt-2">
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <Input
                placeholder={t('forms:labels.schoolUniversity')}
                value={eduForm.institution}
                onChange={(e) => {
                  setEduForm({ ...eduForm, institution: e.target.value });
                  if (eduError) setEduError('');
                }}
              />
              <Input
                placeholder={t('dashboard:member.workspace.qualification')}
                value={eduForm.qualification}
                onChange={(e) => {
                  setEduForm({ ...eduForm, qualification: e.target.value });
                  if (eduError) setEduError('');
                }}
              />
              <Input
                placeholder={t('forms:labels.fieldOfStudy')}
                value={eduForm.fieldOfStudy}
                onChange={(e) => setEduForm({ ...eduForm, fieldOfStudy: e.target.value })}
              />
              <div className="flex gap-2">
                <Input
                  placeholder={t('dashboard:member.workspace.yearRangePlaceholder')}
                  value={eduForm.yearRange}
                  onChange={(e) => setEduForm({ ...eduForm, yearRange: e.target.value })}
                />
                <Button
                  type="button"
                  onClick={() => {
                    if (!eduForm.institution.trim() || !eduForm.qualification.trim()) {
                      const msg = t('dashboard:member.validation.educationRequired');
                      setEduError(msg);
                      toast.error(msg);
                      return;
                    }
                    const next = [
                      ...education,
                      {
                        id: `edu-${Date.now()}`,
                        institution: eduForm.institution.trim(),
                        qualification: eduForm.qualification.trim(),
                        fieldOfStudy: eduForm.fieldOfStudy.trim() || t('dashboard:member.workspace.defaultField'),
                        yearRange: eduForm.yearRange.trim() || '2026',
                      },
                    ];
                    setEducation(next);
                    setEduForm({ institution: '', qualification: '', fieldOfStudy: '', yearRange: '' });
                    setEduError('');
                    void saveChanges({ education: next });
                  }}
                >
                  {t('common:save')}
                </Button>
              </div>
            </div>
            {eduError && (
              <p role="alert" className="text-xs text-red-700 font-medium">
                {eduError}
              </p>
            )}
          </div>
        </div>

        <div className="space-y-4 border-t border-[#DDE7E0] pt-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-lg font-bold text-[#0B100D]">{t('dashboard:member.workspace.documentsTitle')}</h3>
              <p className="text-xs text-[#4B5A52]">
                {t('dashboard:member.workspace.documentGuidance')}
              </p>
            </div>
            <span className="rounded-full bg-[#F6F8F5] px-3 py-1 text-xs font-semibold text-[#174B3A]">
              {t('dashboard:member.workspace.uploadedCount', { count: documents.length })}
            </span>
          </div>

          <div className="space-y-2">
            {documents.map((document) => (
              <div
                key={document.id}
                className="flex flex-col gap-3 rounded-lg border border-[#DDE7E0] p-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#F1F6F2] text-[#174B3A]">
                    <FileText className="h-5 w-5" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[#0B100D]">{document.title}</p>
                    <p className="text-xs capitalize text-[#4B5A52]">
                      {t(`dashboard:member.workspace.documentTypes.${document.type}`)} ·{' '}
                      {new Date(document.uploadedAt).toLocaleDateString(lang === 'rw' ? 'rw-RW' : 'en-US')}
                    </p>
                  </div>
                </div>
                <div className="flex gap-1">
                  <a
                    href={document.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[#DDE7E0] px-2.5 text-xs font-semibold text-[#174B3A]"
                  >
                    <Download className="h-3.5 w-3.5" />
                    {t('dashboard:member.workspace.openDocument')}
                  </a>
                  <Button
                    variant="ghost"
                    size="sm"
                    aria-label={t('dashboard:member.workspace.deleteItem', { item: document.title })}
                    onClick={() => void deleteDocument(document)}
                  >
                    <Trash2 className="h-4 w-4 text-red-700" />
                  </Button>
                </div>
              </div>
            ))}
            {documents.length === 0 && (
              <p className="rounded-lg bg-[#F6F8F5] p-4 text-sm text-[#4B5A52]">
                {t('dashboard:member.workspace.noDocuments')}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-3 rounded-lg bg-[#F6F8F5] p-4 sm:grid-cols-2 lg:grid-cols-4">
            <Input placeholder={t('dashboard:member.workspace.documentTitle')} value={docTitle} onChange={(e) => setDocTitle(e.target.value)} />
            <Select value={docType} onValueChange={(value) => setDocType(value as MemberDocument['type'])}>
              <SelectTrigger aria-label={t('dashboard:member.workspace.documentType')}><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="license">{t('dashboard:member.workspace.documentTypes.license')}</SelectItem>
                <SelectItem value="certificate">{t('dashboard:member.workspace.documentTypes.certificate')}</SelectItem>
                <SelectItem value="transcript">{t('dashboard:member.workspace.documentTypes.transcript')}</SelectItem>
                <SelectItem value="identification">{t('dashboard:member.workspace.documentTypes.identification')}</SelectItem>
                <SelectItem value="other">{t('dashboard:member.workspace.documentTypes.other')}</SelectItem>
              </SelectContent>
            </Select>
            <label className="flex h-10 cursor-pointer items-center gap-2 rounded-md border border-[#DDE7E0] bg-white px-3 text-xs font-semibold text-[#174B3A]">
              <Upload className="h-4 w-4" />
              <span className="truncate">{docFile?.name || t('dashboard:member.workspace.chooseFile')}</span>
              <input
                type="file"
                className="sr-only"
                accept=".pdf,.doc,.docx,.png,.jpg,.jpeg,.webp"
                onChange={(event) => setDocFile(event.target.files?.[0] || null)}
              />
            </label>
            <Button disabled={uploadingDocument} onClick={() => void uploadDocument()}>
              {uploadingDocument
                ? t('dashboard:member.workspace.uploading')
                : t('dashboard:member.workspace.uploadDocument')}
            </Button>
          </div>
        </div>
      </TabsContent>

      <TabsContent value="portfolio" className="space-y-8">
        <div className="space-y-4">
          <h3 className="font-display text-lg font-bold text-[#0B100D]">{t('dashboard:member.workspace.projects')}</h3>
          {pagedProjects.items.map((p) => (
            <div key={p.id} className="rounded-md border border-[#DDE7E0] p-4 flex justify-between gap-4">
              <div>
                <div className="font-semibold text-sm text-[#0B100D]">
                  {p.title} · {p.role} ({p.year})
                </div>
                <p className="text-xs text-[#4B5A52] mt-1">{p.summary}</p>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  const next = projects.filter((x) => x.id !== p.id);
                  setProjects(next);
                  void saveChanges({ projects: next });
                }}
              >
                <Trash2 className="h-4 w-4 text-red-700" />
              </Button>
            </div>
          ))}
          <ListPaginationBar {...pagedProjects} onPageChange={setProjPage} />

          <div className="space-y-2">
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <Input
                placeholder={t('dashboard:member.workspace.projectTitle')}
                value={projForm.title}
                onChange={(e) => {
                  setProjForm({ ...projForm, title: e.target.value });
                  if (projError) setProjError('');
                }}
              />
              <Input
                placeholder={t('dashboard:member.workspace.role')}
                value={projForm.role}
                onChange={(e) => setProjForm({ ...projForm, role: e.target.value })}
              />
              <Input
                placeholder={t('dashboard:member.workspace.summary')}
                value={projForm.summary}
                onChange={(e) => {
                  setProjForm({ ...projForm, summary: e.target.value });
                  if (projError) setProjError('');
                }}
              />
              <div className="flex gap-2">
                <Input
                  placeholder={t('dashboard:member.workspace.year')}
                  value={projForm.year}
                  onChange={(e) => setProjForm({ ...projForm, year: e.target.value })}
                />
                <Button
                  type="button"
                  onClick={() => {
                    if (!projForm.title.trim() || !projForm.summary.trim()) {
                      const msg = t('dashboard:member.validation.projectRequired');
                      setProjError(msg);
                      toast.error(msg);
                      return;
                    }
                    const next = [
                      ...projects,
                      {
                        id: `prj-${Date.now()}`,
                        title: projForm.title.trim(),
                        role: projForm.role.trim() || t('dashboard:member.workspace.contributor'),
                        summary: projForm.summary.trim(),
                        year: projForm.year.trim() || '2026',
                      },
                    ];
                    setProjects(next);
                    setProjForm({ title: '', role: '', summary: '', year: '' });
                    setProjError('');
                    void saveChanges({ projects: next });
                  }}
                >
                  {t('common:save')}
                </Button>
              </div>
            </div>
            {projError && (
              <p role="alert" className="text-xs text-red-700 font-medium">
                {projError}
              </p>
            )}
          </div>
        </div>

        <div className="pt-6 border-t border-[#DDE7E0] space-y-4">
          <h3 className="font-display text-lg font-bold text-[#0B100D]">{t('dashboard:member.workspace.certificatesAchievements')}</h3>
          {pagedCertificates.items.map((c) => (
            <div key={c.id} className="rounded-md border border-[#DDE7E0] p-4 flex justify-between gap-4">
              <div>
                <div className="font-semibold text-sm text-[#0B100D]">{c.name}</div>
                <div className="text-xs text-[#4B5A52]">
                  {c.organization} · {c.issuedAt}
                </div>
              </div>
            </div>
          ))}
          <ListPaginationBar {...pagedCertificates} onPageChange={setCertPage} />

          <div className="space-y-2">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <Input
                placeholder={t('dashboard:member.workspace.certificateName')}
                value={certForm.name}
                onChange={(e) => {
                  setCertForm({ ...certForm, name: e.target.value });
                  if (certError) setCertError('');
                }}
              />
              <Input
                placeholder={t('dashboard:member.workspace.issuingOrganization')}
                value={certForm.organization}
                onChange={(e) => {
                  setCertForm({ ...certForm, organization: e.target.value });
                  if (certError) setCertError('');
                }}
              />
              <div className="flex gap-2">
                <Input
                  placeholder={t('dashboard:member.workspace.issuedDate')}
                  value={certForm.issuedAt}
                  onChange={(e) => setCertForm({ ...certForm, issuedAt: e.target.value })}
                />
                <Button
                  type="button"
                  onClick={() => {
                    if (!certForm.name.trim() || !certForm.organization.trim()) {
                      const msg = t('dashboard:member.validation.certificateRequired');
                      setCertError(msg);
                      toast.error(msg);
                      return;
                    }
                    const next = [
                      ...certificates,
                      {
                        id: `cert-${Date.now()}`,
                        name: certForm.name.trim(),
                        organization: certForm.organization.trim(),
                        issuedAt: certForm.issuedAt.trim() || '2026',
                      },
                    ];
                    setCertificates(next);
                    setCertForm({ name: '', organization: '', issuedAt: '' });
                    setCertError('');
                    void saveChanges({ certificates: next });
                  }}
                >
                  {t('common:save')}
                </Button>
              </div>
            </div>
            {certError && (
              <p role="alert" className="text-xs text-red-700 font-medium">
                {certError}
              </p>
            )}
          </div>

          {member.achievements.length > 0 && (
            <div className="space-y-2 pt-3">
              {member.achievements.map((a) => (
                <div key={a.id} className="flex items-center gap-2 text-sm text-[#0B100D]">
                  {a.verified ? (
                    <ShieldCheck className="h-4 w-4 text-[#174B3A]" />
                  ) : (
                    <Award className="h-4 w-4 text-[#16A34A]" />
                  )}
                  <span>
                    {a.title} — {a.issuer} ({a.year})
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </TabsContent>

      <TabsContent value="privacy" className="space-y-4 max-w-xl">
        {(Object.keys(visibility) as Array<keyof MemberVisibility>).map((key) => (
          <div
            key={key}
            className="flex items-center justify-between gap-4 rounded-md border border-[#DDE7E0] p-4"
          >
            <Label htmlFor={`vis-${key}`} className="cursor-pointer font-medium">
              {t(`dashboard:member.visibilityToggles.${key}`)}
            </Label>
            <Switch
              id={`vis-${key}`}
              checked={visibility[key]}
              onCheckedChange={(val) => toggleVisibility(key, val)}
            />
          </div>
        ))}
      </TabsContent>

      <TabsContent value="applications" className="space-y-4">
        {appliedOpps.length === 0 ? (
          <div className="rounded-md border border-[#DDE7E0] bg-[#F6F8F5] p-6 text-center space-y-3">
            <p className="text-sm text-[#4B5A52]">{t('dashboard:member.noApplications')}</p>
            <Button asChild variant="outline" size="sm">
              <Link to="/opportunities">{t('navigation:opportunities')}</Link>
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            {pagedApps.items.map((opp) => (
              <div
                key={opp.id}
                className="rounded-md border border-[#DDE7E0] p-4 flex items-center justify-between gap-4"
              >
                <div>
                  <div className="font-display font-bold text-[#0B100D]">
                    {getLocalizedText(opp.title, lang)}
                  </div>
                  <div className="text-xs text-[#4B5A52] mt-0.5">
                    {opp.organization} · {opp.deadline}
                  </div>
                </div>
                <Link
                  to={`/opportunities/${opp.slug}`}
                  className="text-xs font-semibold text-[#174B3A] hover:underline"
                >
                  {t('common:viewDetails')}
                </Link>
              </div>
            ))}
            <ListPaginationBar {...pagedApps} onPageChange={setAppsPage} />
          </div>
        )}
      </TabsContent>

      <TabsContent value="attendance" className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-lg font-bold text-[#174B3A]">{t('dashboard:member.tabs.attendance')}</h2>
            <p className="text-sm text-[#4B5A52]">{t('dashboard:member.workspace.attendancePrivacy')}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="ghost"
              className="h-auto min-h-11 whitespace-normal"
              onClick={() => setAttendanceNonce((current) => current + 1)}
              disabled={attendanceLoading}
            >
              <RefreshCw
                className={`h-4 w-4 ${attendanceLoading ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              {t('common:refresh')}
            </Button>
            <Button
              type="button"
              variant="outline"
              className="h-auto min-h-11 whitespace-normal"
              onClick={() => void exportMemberAttendance()}
              disabled={attendanceLoading || attendance.length === 0}
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              {t('dashboard:member.workspace.downloadAttendance')}
            </Button>
          </div>
        </div>
        {attendanceLoading ? (
          <p role="status" className="rounded-xl bg-[#F6F8F5] p-5 text-sm text-[#4B5A52]">{t('common:loading')}</p>
        ) : attendanceError ? (
          <div role="alert" className="space-y-3 rounded-xl border border-red-200 bg-red-50 p-5">
            <p className="text-sm text-red-800">{attendanceError}</p>
            <Button type="button" variant="outline" onClick={() => setAttendanceRetry((count) => count + 1)}>{t('common:retry')}</Button>
          </div>
        ) : attendance.length === 0 ? (
          <p className="rounded-xl bg-[#F6F8F5] p-5 text-sm text-[#4B5A52]">{t('dashboard:member.workspace.noAttendance')}</p>
        ) : (
          <>
            <div className="overflow-x-auto rounded-xl border border-[#DDE7E0]">
              <table className="w-full min-w-[820px] text-left text-sm">
                <thead className="bg-[#F1F6F2] text-[#174B3A]">
                  <tr>
                    <th scope="col" className="p-3">{t('forms:attendance.fullName')}</th>
                    <th scope="col" className="p-3">{t('forms:attendance.meeting')}</th>
                    <th scope="col" className="p-3">{t('forms:attendance.employmentStatus')}</th>
                    <th scope="col" className="p-3">{t('forms:attendance.phone')}</th>
                    <th scope="col" className="p-3">{t('dashboard:member.workspace.attendanceLocation')}</th>
                    <th scope="col" className="p-3">{t('dashboard:member.workspace.attendanceDate')}</th>
                  </tr>
                </thead>
                <tbody>
                  {pagedMemberAttendance.items.map((record, index) => (
                    <tr key={`${record.date}-${record.phone}-${index}`} className="border-t border-[#EFF4F0]">
                      <td className="p-3 font-semibold">{record.fullName}</td>
                      <td className="p-3">{record.meetingTitle || t('forms:attendance.meeting')}</td>
                      <td className="p-3">{employmentLabel(record.employmentStatus)}</td>
                      <td className="p-3">{record.phone}</td>
                      <td className="p-3">{record.location}</td>
                      <td className="p-3">{record.date}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <ListPaginationBar {...pagedMemberAttendance} onPageChange={setAttendancePage} />
          </>
        )}
      </TabsContent>
      </Tabs>
    </div>
  );
}
