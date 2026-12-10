import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import {
  ArrowRight,
  Award,
  BriefcaseBusiness,
  CalendarDays,
  Camera,
  CheckCircle2,
  ChevronRight,
  Download,
  FileText,
  FolderKanban,
  GraduationCap,
  Home,
  Lock,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  RefreshCw,
  ShieldCheck,
  Trash2,
  Upload,
  UserRound,
  X,
} from 'lucide-react';
import { PageHero } from '@/src/components/sections/PageHero';
import { PublicLayout } from '@/src/components/layout/PublicLayout';
import { LanguageSwitcher } from '@/src/components/navigation/LanguageSwitcher';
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
import { ApiError, memberApi, publicApi } from '@/src/services/api';
import {
  getRwandaCells,
  getRwandaSectors,
  resolveRwandaLocation,
  RWANDA_DISTRICTS,
} from '@/src/data/rwandaLocations';
import { cn } from '@/src/lib/utils';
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
  Meeting,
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
  sector: string;
  cell: string;
  consentAccepted: boolean;
}

type MemberSection = 'profile' | 'credentials' | 'portfolio' | 'privacy' | 'applications' | 'attendance';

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
      <div className="flex min-h-screen items-center justify-center bg-[#F6F8F5]">
        <p className="text-sm text-[#4B5A52]">{t('common:loading')}</p>
      </div>
    );
  }

  if (!memberToken || !memberProfile) {
    return (
      <PublicLayout>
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
      </PublicLayout>
    );
  }

  if (!memberProfile.onboardingComplete) {
    const roleLabel = t(`forms:options.tracks.${memberProfile.role}`);
    return (
      <PublicLayout>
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
      </PublicLayout>
    );
  }

  return (
    <MemberWorkspace
      token={memberToken}
      member={memberProfile}
      opportunities={bootstrapData?.opportunities || []}
      lang={lang}
      refreshKey={dashboardRefreshNonce}
      refreshing={refreshingDashboard}
      onRefresh={() => void refreshDashboard()}
      onSignOut={() => void handleMemberSignOut()}
      onUpdated={(updated) => {
        setMemberSession(memberToken, updated);
        void refetchBootstrap();
      }}
    />
  );
}

function MemberAuthLayout({
  onSuccess,
}: {
  onSuccess: (token: string, member: MemberProfile) => void;
}) {
  const { t, i18n } = useTranslation(['dashboard', 'forms', 'common']);
  const [searchParams] = useSearchParams();
  const loginSchema = useMemo(() => createLoginSchema(t), [t, i18n.language]);
  const registerSchema = useMemo(() => createMemberRegisterSchema(t), [t, i18n.language]);
  const pledgeItems = t('dashboard:member.portalPledgeItems', { returnObjects: true }) as string[];
  const registerSteps = t('forms:steps.memberRegister', { returnObjects: true }) as FormStepMeta[];
  const roleParam = searchParams.get('role');
  const requestedRole: 'member' | 'mentor' = roleParam === 'mentor' ? 'mentor' : 'member';
  const modeParam = searchParams.get('mode');
  const requestedTab: 'signin' | 'register' =
    modeParam === 'signin' ? 'signin' : modeParam === 'register' || roleParam ? 'register' : 'signin';

  const [authTab, setAuthTab] = useState<'signin' | 'register'>(requestedTab);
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
      role: requestedRole,
      phone: '',
      district: '',
      sector: '',
      cell: '',
      consentAccepted: false,
    },
  });

  useEffect(() => {
    setAuthTab(requestedTab);
    registerForm.setValue('role', requestedRole);
  }, [registerForm, requestedRole, requestedTab]);

  const selectedDistrict = registerForm.watch('district');
  const selectedSector = registerForm.watch('sector');
  const registerSectors = useMemo(
    () => getRwandaSectors(selectedDistrict),
    [selectedDistrict]
  );
  const registerCells = useMemo(
    () => getRwandaCells(selectedDistrict, selectedSector),
    [selectedDistrict, selectedSector]
  );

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
            <button type="button" onClick={() => setAuthTab('register')}>
              <span>{t('dashboard:member.applyHere')}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </Button>
        </div>
      </aside>

      {/* Right Sign In / Register Card */}
      <div className="form-panel relative overflow-hidden lg:col-span-7 rounded-[28px] border border-[#DDE7E0] bg-white p-5 shadow-[0_28px_80px_-60px_rgba(23,75,58,0.65)] sm:p-8 lg:p-10">
        <Tabs value={authTab} onValueChange={(value) => setAuthTab(value as 'signin' | 'register')}>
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
                    <Controller
                      control={registerForm.control}
                      name="district"
                      render={({ field }) => (
                        <div className="space-y-1.5">
                          <Label htmlFor="m-reg-dist">{t('forms:labels.district')}</Label>
                          <Select
                            value={field.value}
                            onValueChange={(value) => {
                              field.onChange(value);
                              registerForm.setValue('sector', '');
                              registerForm.setValue('cell', '');
                            }}
                          >
                            <SelectTrigger id="m-reg-dist">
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
                          {registerForm.formState.errors.district && (
                            <p role="alert" className="text-xs text-red-700 font-medium">
                              {registerForm.formState.errors.district.message}
                            </p>
                          )}
                        </div>
                      )}
                    />
                    <Controller
                      control={registerForm.control}
                      name="sector"
                      render={({ field }) => (
                        <div className="space-y-1.5">
                          <Label htmlFor="m-reg-sector">{t('forms:labels.sector')}</Label>
                          <Select
                            value={field.value}
                            onValueChange={(value) => {
                              field.onChange(value);
                              registerForm.setValue('cell', '');
                            }}
                            disabled={!selectedDistrict}
                          >
                            <SelectTrigger id="m-reg-sector">
                              <SelectValue placeholder={t('forms:placeholders.sectorSelect')} />
                            </SelectTrigger>
                            <SelectContent>
                              {registerSectors.map((sector) => (
                                <SelectItem key={sector} value={sector}>
                                  {sector}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          {registerForm.formState.errors.sector && (
                            <p role="alert" className="text-xs text-red-700 font-medium">
                              {registerForm.formState.errors.sector.message}
                            </p>
                          )}
                        </div>
                      )}
                    />
                    <Controller
                      control={registerForm.control}
                      name="cell"
                      render={({ field }) => (
                        <div className="space-y-1.5">
                          <Label htmlFor="m-reg-cell">{t('forms:labels.cell')}</Label>
                          <Select
                            value={field.value}
                            onValueChange={field.onChange}
                            disabled={!selectedSector}
                          >
                            <SelectTrigger id="m-reg-cell">
                              <SelectValue placeholder={t('forms:placeholders.cellSelect')} />
                            </SelectTrigger>
                            <SelectContent>
                              {registerCells.map((cell) => (
                                <SelectItem key={cell} value={cell}>
                                  {cell}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          {registerForm.formState.errors.cell && (
                            <p role="alert" className="text-xs text-red-700 font-medium">
                              {registerForm.formState.errors.cell.message}
                            </p>
                          )}
                        </div>
                      )}
                    />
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
  refreshing,
  onRefresh,
  onSignOut,
  onUpdated,
}: {
  token: string;
  member: MemberProfile;
  opportunities: Array<{ id: string; slug: string; title: { en: string; rw: string }; organization: string; deadline: string }>;
  lang: Language;
  refreshKey: number;
  refreshing: boolean;
  onRefresh: () => void;
  onSignOut: () => void;
  onUpdated: (member: MemberProfile) => void;
}) {
  const { t } = useTranslation(['dashboard', 'forms', 'common', 'navigation']);
  const [activeSection, setActiveSection] = useState<MemberSection>('profile');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => {
    if (typeof window === 'undefined') return false;
    try {
      return window.localStorage.getItem('yetf.memberSidebarCollapsed') === 'true';
    } catch {
      return false;
    }
  });
  const [saving, setSaving] = useState(false);
  const [attendance, setAttendance] = useState<MemberAttendanceRecord[]>([]);
  const [attendanceLoading, setAttendanceLoading] = useState(true);
  const [attendanceError, setAttendanceError] = useState('');
  const [attendanceRetry, setAttendanceRetry] = useState(0);
  const [attendanceNonce, setAttendanceNonce] = useState(0);
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [meetingsLoading, setMeetingsLoading] = useState(true);
  const [meetingsError, setMeetingsError] = useState('');
  const [selectedMeetingId, setSelectedMeetingId] = useState('');
  const [attendanceMode, setAttendanceMode] = useState<'new' | 'returning'>('new');
  const [attendanceModeTouched, setAttendanceModeTouched] = useState(false);
  const [attendanceForm, setAttendanceForm] = useState({
    age: '',
    village: [member.cell, member.sector, member.district].filter(Boolean).join(', '),
    education: '',
    otherEducation: '',
    employmentStatus: '' as
      | ''
      | 'employed'
      | 'not-employed'
      | 'self-employed'
      | 'student',
  });
  const [attendanceSubmitting, setAttendanceSubmitting] = useState(false);
  const [attendanceConfirmation, setAttendanceConfirmation] = useState<{
    id: string;
    meetingTitle: string;
    meetingDate: string;
  } | null>(null);

  const initialLocation = resolveRwandaLocation(
    member.district,
    member.sector,
    member.cell
  );
  const [fullName, setFullName] = useState(member.fullName);
  const [district, setDistrict] = useState(initialLocation.district);
  const [sector, setSector] = useState(initialLocation.sector);
  const [cell, setCell] = useState(initialLocation.cell);
  const sectorOptions = useMemo(() => getRwandaSectors(district), [district]);
  const cellOptions = useMemo(
    () => getRwandaCells(district, sector),
    [district, sector]
  );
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
  const [displaySettings, setDisplaySettings] = useState(() => {
    if (typeof window === 'undefined') {
      return { showEmail: true, showProfileStrength: true, showActivityStats: true };
    }
    try {
      const stored = window.localStorage.getItem('yetf.memberDashboardDisplay');
      if (!stored) return { showEmail: true, showProfileStrength: true, showActivityStats: true };
      const parsed = JSON.parse(stored) as Partial<{
        showEmail: boolean;
        showProfileStrength: boolean;
        showActivityStats: boolean;
      }>;
      return {
        showEmail: parsed.showEmail ?? true,
        showProfileStrength: parsed.showProfileStrength ?? true,
        showActivityStats: parsed.showActivityStats ?? true,
      };
    } catch {
      return { showEmail: true, showProfileStrength: true, showActivityStats: true };
    }
  });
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
    let active = true;
    setMeetingsLoading(true);
    setMeetingsError('');
    publicApi
      .getMeetings()
      .then((response) => {
        if (!active) return;
        const list = Array.isArray(response.meetings) ? response.meetings : [];
        setMeetings(list);
        setSelectedMeetingId((current) =>
          current && list.some((meeting) => meeting.id === current)
            ? current
            : list[0]?.id || ''
        );
      })
      .catch((error: unknown) => {
        if (active) {
          setMeetingsError(error instanceof Error ? error.message : t('common:errorLoading'));
        }
      })
      .finally(() => {
        if (active) setMeetingsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [attendanceNonce, t]);

  useEffect(() => {
    if (attendanceLoading || attendanceModeTouched) return;
    setAttendanceMode(attendance.length > 0 ? 'returning' : 'new');
  }, [attendance.length, attendanceLoading, attendanceModeTouched]);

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

  useEffect(() => {
    try {
      window.localStorage.setItem('yetf.memberDashboardDisplay', JSON.stringify(displaySettings));
    } catch {}
  }, [displaySettings]);

  useEffect(() => {
    const roots = [document.documentElement, document.body];
    roots.forEach((element) => element.classList.add('member-dashboard'));
    return () => roots.forEach((element) => element.classList.remove('member-dashboard'));
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem('yetf.memberSidebarCollapsed', String(sidebarCollapsed));
    } catch {
      return;
    }
  }, [sidebarCollapsed]);

  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 1024px)');
    const handleDesktopChange = (event: MediaQueryListEvent) => {
      if (event.matches) setMobileNavOpen(false);
    };
    desktop.addEventListener('change', handleDesktopChange);
    return () => desktop.removeEventListener('change', handleDesktopChange);
  }, []);

  useEffect(() => {
    if (!mobileNavOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileNavOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [mobileNavOpen]);

  const selectedMeeting = useMemo(
    () => meetings.find((meeting) => meeting.id === selectedMeetingId),
    [meetings, selectedMeetingId]
  );

  const alreadyConfirmedForSelected = useMemo(
    () =>
      Boolean(selectedMeetingId) &&
      attendance.some((record) => record.meetingId === selectedMeetingId),
    [attendance, selectedMeetingId]
  );

  const formatMeetingDate = (date: string) => {
    const parsed = /^\d{4}-\d{2}-\d{2}$/.test(date)
      ? new Date(`${date}T00:00:00`)
      : new Date(date);
    if (Number.isNaN(parsed.getTime())) return date;
    return parsed.toLocaleDateString(lang === 'rw' ? 'rw-RW' : 'en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const selectAttendanceMode = (mode: 'new' | 'returning') => {
    setAttendanceMode(mode);
    setAttendanceModeTouched(true);
  };

  const updateAttendanceForm = (
    field: keyof typeof attendanceForm,
    value: string
  ) => {
    setAttendanceForm(
      (current) => ({ ...current, [field]: value }) as typeof attendanceForm
    );
  };

  const completeAttendance = (record: {
    id: string;
    meetingTitle: string;
    meetingDate: string;
  }) => {
    setAttendanceConfirmation({
      id: record.id,
      meetingTitle: record.meetingTitle,
      meetingDate: record.meetingDate,
    });
    setAttendanceNonce((current) => current + 1);
    toast.success(
      t('dashboard:member.workspace.attendanceConfirmSuccess', { id: record.id })
    );
  };

  const confirmAttendanceWithSavedDetails = async () => {
    if (!selectedMeeting || attendanceSubmitting || alreadyConfirmedForSelected) {
      if (!selectedMeeting) {
        toast.error(t('dashboard:member.workspace.attendanceSelectMeetingFirst'));
      }
      return;
    }
    setAttendanceSubmitting(true);
    try {
      const res = await memberApi.confirmAttendance(token, {
        meetingId: selectedMeeting.id,
      });
      completeAttendance(res.attendance);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : t('dashboard:member.workspace.attendanceConfirmFailed')
      );
    } finally {
      setAttendanceSubmitting(false);
    }
  };

  const submitNewAttendance = async (event: FormEvent) => {
    event.preventDefault();
    if (!selectedMeeting || alreadyConfirmedForSelected) {
      toast.error(t('dashboard:member.workspace.attendanceSelectMeetingFirst'));
      return;
    }
    if (
      !attendanceForm.age ||
      !attendanceForm.village.trim() ||
      !attendanceForm.education ||
      (attendanceForm.education === 'other' && !attendanceForm.otherEducation.trim()) ||
      !attendanceForm.employmentStatus
    ) {
      toast.error(t('forms:attendance.validationError'));
      return;
    }
    setAttendanceSubmitting(true);
    try {
      const res = await memberApi.confirmAttendance(token, {
        meetingId: selectedMeeting.id,
        age: Number(attendanceForm.age),
        village: attendanceForm.village.trim(),
        education:
          attendanceForm.education === 'other'
            ? attendanceForm.otherEducation.trim()
            : attendanceForm.education,
        employmentStatus: attendanceForm.employmentStatus,
      });
      completeAttendance(res.attendance);
      setAttendanceForm((current) => ({
        ...current,
        age: '',
        education: '',
        otherEducation: '',
        employmentStatus: '',
      }));
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : t('dashboard:member.workspace.attendanceConfirmFailed')
      );
    } finally {
      setAttendanceSubmitting(false);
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

  const toggleDisplaySetting = (
    key: keyof typeof displaySettings,
    val: boolean
  ) => {
    setDisplaySettings((current) => ({ ...current, [key]: val }));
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

  const completionFields =
    member.role === 'mentor'
      ? [
          fullName,
          district,
          sector,
          cell,
          phone,
          headline,
          bio,
          mentorOrganization,
          mentorExpertise,
          mentorExperience,
          mentorAvailability,
          Boolean(avatarUrl),
        ]
      : [
          fullName,
          district,
          sector,
          cell,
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

  const navItems: Array<{
    value: MemberSection;
    label: string;
    icon: typeof UserRound;
  }> = [
    { value: 'profile', label: t('dashboard:member.tabs.profile'), icon: UserRound },
    { value: 'credentials', label: t('dashboard:member.tabs.credentials'), icon: GraduationCap },
    { value: 'portfolio', label: t('dashboard:member.tabs.portfolio'), icon: FolderKanban },
    { value: 'applications', label: t('dashboard:member.tabs.applications'), icon: BriefcaseBusiness },
    { value: 'attendance', label: t('dashboard:member.tabs.attendance'), icon: CalendarDays },
    { value: 'privacy', label: t('dashboard:member.tabs.privacy'), icon: ShieldCheck },
  ];

  const handleSectionChange = (value: string) => {
    const section = value as MemberSection;
    setActiveSection(section);
    setMobileNavOpen(false);
    if (section === 'attendance') setAttendanceNonce((current) => current + 1);
  };

  const roleLabel = t(
    `dashboard:member.workspace.${member.role === 'mentor' ? 'mentorDashboardLabel' : 'dashboardLabel'}`
  );

  return (
    <div className="min-h-screen bg-[#F6F8F5]">
      <a
        href="#member-dashboard-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-50 focus:rounded-md focus:bg-[#174B3A] focus:px-4 focus:py-2 focus:text-sm focus:text-white"
      >
        {t('navigation:skipToContent')}
      </a>
      <button
        type="button"
        aria-label={t('navigation:closeMenu')}
        aria-hidden={!mobileNavOpen}
        tabIndex={mobileNavOpen ? 0 : -1}
        onClick={() => setMobileNavOpen(false)}
        className={cn(
          'fixed inset-0 z-40 bg-[#0B100D]/65 backdrop-blur-sm transition-opacity duration-300 lg:hidden',
          mobileNavOpen ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
        )}
      />
      <aside
        id="member-sidebar"
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex w-72 shrink-0 flex-col overflow-hidden border-r border-white/10 bg-[linear-gradient(180deg,#0B2F23_0%,#174B3A_52%,#0B2F23_100%)] text-white shadow-[0_32px_100px_-28px_rgba(11,16,13,0.9)] transition-[width,transform,visibility] duration-300 ease-out',
          mobileNavOpen ? 'visible translate-x-0' : 'invisible -translate-x-full lg:visible lg:translate-x-0',
          sidebarCollapsed ? 'lg:w-20' : 'lg:w-72'
        )}
      >
        <div
          className={cn(
            'flex h-16 shrink-0 items-center gap-2 border-b border-white/10 px-4',
            sidebarCollapsed ? 'justify-between lg:justify-center lg:px-2' : 'justify-between'
          )}
        >
          <Link to="/member" className="flex min-w-0 items-center gap-3" title="YETF">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#3DDC84] font-display text-lg font-extrabold text-[#0B2F23] shadow-[0_10px_30px_-12px_rgba(61,220,132,0.9)]">
              Y
            </span>
            <span className={cn('min-w-0', sidebarCollapsed && 'lg:hidden')}>
              <span className="block truncate font-display text-sm font-extrabold uppercase tracking-[0.12em] text-white">
                YETF
              </span>
              <span className="block truncate text-[10px] font-semibold uppercase tracking-[0.16em] text-[#86EFAC]">
                {roleLabel}
              </span>
            </span>
          </Link>
          <button
            type="button"
            className={cn(
              'hidden h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-white/70 transition hover:bg-white/10 hover:text-white lg:inline-flex',
              sidebarCollapsed && 'lg:hidden'
            )}
            aria-label={t('common:collapseSidebar')}
            onClick={() => setSidebarCollapsed(true)}
          >
            <PanelLeftClose className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-white/80 transition hover:bg-white/10 hover:text-white lg:hidden"
            aria-label={t('navigation:closeMenu')}
            onClick={() => setMobileNavOpen(false)}
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {sidebarCollapsed && (
          <div className="hidden shrink-0 justify-center border-b border-white/10 py-2 lg:flex">
            <button
              type="button"
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-white/70 transition hover:bg-white/10 hover:text-white"
              aria-label={t('common:expandSidebar')}
              onClick={() => setSidebarCollapsed(false)}
            >
              <PanelLeftOpen className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}

        <div className="flex min-h-0 flex-1 flex-col">
          <div className="border-b border-white/10 p-3">
            <div
              className={cn(
                'rounded-2xl border border-white/10 bg-white/[0.06] p-3',
                sidebarCollapsed && 'lg:border-0 lg:bg-transparent lg:p-1'
              )}
            >
              <div className={cn('flex items-center gap-3', sidebarCollapsed && 'lg:justify-center')}>
                <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-xl bg-white/10 text-white ring-1 ring-white/20">
                  {avatarUrl ? (
                    <img src={avatarUrl} alt={member.fullName} className="h-full w-full object-cover" loading="lazy" decoding="async" />
                  ) : (
                    <span className="flex h-full w-full items-center justify-center font-display text-lg font-extrabold">
                      {member.fullName.charAt(0).toUpperCase()}
                    </span>
                  )}
                </div>
                <div className={cn('min-w-0 flex-1', sidebarCollapsed && 'lg:hidden')}>
                  <p className="truncate text-sm font-bold text-white">{member.fullName}</p>
                  {displaySettings.showEmail && (
                    <p className="truncate text-xs text-white/65">{member.email}</p>
                  )}
                </div>
              </div>
              {displaySettings.showProfileStrength && (
                <div className={cn('mt-3', sidebarCollapsed && 'lg:hidden')}>
                  <div className="flex items-center justify-between text-[11px] font-semibold text-white/75">
                    <span>{t('dashboard:member.workspace.profileStrength')}</span>
                    <span className="text-[#86EFAC]">{completion}%</span>
                  </div>
                  <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/10">
                    <div className="h-full rounded-full bg-[#3DDC84] transition-all" style={{ width: `${completion}%` }} />
                  </div>
                </div>
              )}
            </div>
          </div>

          <nav
            id="member-navigation"
            aria-label={t('navigation:memberNavigation')}
            className="no-scrollbar min-h-0 flex-1 overflow-y-auto p-3"
          >
            <p
              className={cn(
                'px-3 pb-2 text-[10px] font-bold uppercase tracking-[0.18em] text-white/45',
                sidebarCollapsed && 'lg:hidden'
              )}
            >
              {t('dashboard:member.navLabel')}
            </p>
            <div className="space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeSection === item.value;
                return (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() => handleSectionChange(item.value)}
                    aria-current={isActive ? 'page' : undefined}
                    title={sidebarCollapsed ? item.label : undefined}
                    className={cn(
                      'group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3DDC84]/70',
                      sidebarCollapsed && 'lg:justify-center lg:px-0',
                      isActive
                        ? 'bg-[#3DDC84] text-[#0B2F23] shadow-[0_12px_30px_-16px_rgba(61,220,132,0.95)]'
                        : 'text-white/70 hover:bg-white/10 hover:text-white'
                    )}
                  >
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span className={cn('min-w-0 flex-1 break-words', sidebarCollapsed && 'lg:hidden')}>
                      {item.label}
                    </span>
                    <ChevronRight
                      className={cn(
                        'h-4 w-4 shrink-0 transition',
                        isActive ? 'opacity-100' : 'opacity-0 group-hover:opacity-40',
                        sidebarCollapsed && 'lg:hidden'
                      )}
                      aria-hidden="true"
                    />
                  </button>
                );
              })}
            </div>
          </nav>

          <div className="shrink-0 space-y-2 border-t border-white/10 p-3">
            <div
              className={cn(
                'flex items-start gap-2 rounded-xl border border-white/10 bg-white/5 p-3',
                sidebarCollapsed && 'lg:hidden'
              )}
            >
              <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[#86EFAC]" aria-hidden="true" />
              <p className="text-[11px] leading-4 text-white/60">{t('dashboard:member.privacyShort')}</p>
            </div>
            <Link
              to="/"
              title={sidebarCollapsed ? t('navigation:home') : undefined}
              className={cn(
                'flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-semibold text-white/70 transition hover:bg-white/10 hover:text-white',
                sidebarCollapsed && 'lg:justify-center lg:px-0'
              )}
            >
              <Home className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className={cn(sidebarCollapsed && 'lg:hidden')}>{t('navigation:home')}</span>
            </Link>
            <button
              type="button"
              onClick={onSignOut}
              title={sidebarCollapsed ? t('dashboard:member.signOut') : undefined}
              className={cn(
                'flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm font-semibold text-[#FCA5A5] transition hover:bg-red-500/10 hover:text-[#FECACA]',
                sidebarCollapsed && 'lg:justify-center lg:px-0'
              )}
            >
              <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className={cn(sidebarCollapsed && 'lg:hidden')}>{t('dashboard:member.signOut')}</span>
            </button>
          </div>
        </div>
      </aside>

      <div className={cn('min-w-0 transition-[padding] duration-300 ease-out', sidebarCollapsed ? 'lg:pl-20' : 'lg:pl-72')}>
        <header className="sticky top-0 z-30 border-b border-[#DDE7E0] bg-white/95 px-4 py-3 backdrop-blur sm:px-6 lg:px-8">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#174B3A] text-white shadow-sm transition hover:bg-[#0E3628] lg:hidden"
                aria-label={t('navigation:openMenu')}
                aria-expanded={mobileNavOpen}
                aria-controls="member-sidebar"
                onClick={() => setMobileNavOpen(true)}
              >
                <Menu className="h-4 w-4" aria-hidden="true" />
              </button>
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#15803D]">{roleLabel}</p>
                <h1 className="truncate font-display text-xl font-extrabold text-[#174B3A] sm:text-2xl">
                  {t(`dashboard:member.tabs.${activeSection}`)}
                </h1>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2 sm:justify-end">
              <span className="hidden items-center gap-1.5 rounded-full bg-[#F1F6F2] px-3 py-1.5 text-xs font-semibold text-[#174B3A] sm:inline-flex">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                {t(`dashboard:member.statuses.${member.status}`)}
              </span>
              <LanguageSwitcher />
              <Button variant="ghost" size="sm" className="h-auto min-h-9" onClick={onRefresh} disabled={refreshing}>
                <RefreshCw className={cn('h-4 w-4', refreshing && 'animate-spin')} aria-hidden="true" />
                <span className="hidden sm:inline">{t('common:refresh')}</span>
              </Button>
              <Button variant="ghost" size="sm" className="h-auto min-h-9" onClick={onSignOut}>
                <LogOut className="h-4 w-4" aria-hidden="true" />
                <span className="sr-only">{t('dashboard:member.signOut')}</span>
              </Button>
            </div>
          </div>
        </header>

        <main id="member-dashboard-content" tabIndex={-1} className="p-4 outline-none sm:p-6 lg:p-8">
          <div className="mx-auto max-w-6xl space-y-6">
            <section className="overflow-hidden rounded-2xl border border-[#DDE7E0] bg-white shadow-[0_28px_80px_-60px_rgba(23,75,58,0.65)]">
              <div
                className={cn(
                  'grid gap-6 p-5 sm:p-6',
                  (displaySettings.showProfileStrength || displaySettings.showActivityStats) &&
                    'lg:grid-cols-[1fr_280px]'
                )}
              >
                <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
                  <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl bg-[#174B3A] text-white sm:h-24 sm:w-24">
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
                    <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#15803D]">{roleLabel}</p>
                    <h2 className="mt-1 font-display text-2xl font-extrabold text-[#174B3A]">{member.fullName}</h2>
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
                {(displaySettings.showProfileStrength || displaySettings.showActivityStats) && (
                  <div className="rounded-xl bg-[#F6F8F5] p-4">
                    {displaySettings.showProfileStrength && (
                      <>
                        <div className="flex items-center justify-between text-sm">
                          <span className="font-semibold text-[#174B3A]">{t('dashboard:member.workspace.profileStrength')}</span>
                          <span className="font-display text-lg font-extrabold text-[#15803D]">{completion}%</span>
                        </div>
                        <div className="mt-2 h-2 overflow-hidden rounded-full bg-[#DDE7E0]">
                          <div className="h-full rounded-full bg-[#15803D] transition-all" style={{ width: `${completion}%` }} />
                        </div>
                        <p className="mt-3 text-xs text-[#4B5A52]">
                          {completion >= 80
                            ? t('dashboard:member.workspace.strongProfile')
                            : t('dashboard:member.workspace.profileTips')}
                        </p>
                      </>
                    )}
                    {displaySettings.showActivityStats && (
                      <>
                        {!displaySettings.showProfileStrength && (
                          <p className="text-sm font-semibold text-[#174B3A]">
                            {t('dashboard:member.displaySettings.activitySnapshot')}
                          </p>
                        )}
                        <div
                          className={cn(
                            'grid grid-cols-2 gap-2 text-center sm:grid-cols-4',
                            displaySettings.showProfileStrength && 'mt-4'
                          )}
                        >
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
                          <div>
                            <p className="font-display text-lg font-extrabold text-[#174B3A]">{attendance.length}</p>
                            <p className="text-[10px] uppercase tracking-wide text-[#4B5A52]">{t('dashboard:member.tabs.attendance')}</p>
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                )}
              </div>
            </section>

            <Tabs
              value={activeSection}
              onValueChange={handleSectionChange}
              className="rounded-2xl border border-[#DDE7E0] bg-white p-4 sm:p-6 lg:p-8"
            >
              <TabsList className="no-scrollbar mb-5 flex w-full justify-start gap-1 overflow-x-auto rounded-xl bg-[#F1F6F2] p-1 lg:hidden">
                {navItems.map((item) => (
                  <TabsTrigger key={item.value} value={item.value} className="min-w-max px-3 py-2 text-xs sm:text-sm">
                    {item.label}
                  </TabsTrigger>
                ))}
              </TabsList>

      <TabsContent value="profile" className="space-y-6 max-w-3xl">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="prof-name">{t('forms:labels.fullName')}</Label>
            <Input id="prof-name" value={fullName} onChange={(e) => setFullName(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="prof-dist">{t('forms:labels.district')}</Label>
            <Select
              value={district}
              onValueChange={(value) => {
                setDistrict(value);
                setSector('');
                setCell('');
              }}
            >
              <SelectTrigger id="prof-dist">
                <SelectValue placeholder={t('forms:placeholders.districtSelect')} />
              </SelectTrigger>
              <SelectContent>
                {RWANDA_DISTRICTS.map((option) => (
                  <SelectItem key={option} value={option}>
                    {option}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="prof-sector">{t('forms:labels.sector')}</Label>
            <Select
              value={sector}
              onValueChange={(value) => {
                setSector(value);
                setCell('');
              }}
              disabled={!district}
            >
              <SelectTrigger id="prof-sector">
                <SelectValue placeholder={t('forms:placeholders.sectorSelect')} />
              </SelectTrigger>
              <SelectContent>
                {sectorOptions.map((option) => (
                  <SelectItem key={option} value={option}>
                    {option}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="prof-cell">{t('forms:labels.cell')}</Label>
            <Select
              value={cell}
              onValueChange={setCell}
              disabled={!sector}
            >
              <SelectTrigger id="prof-cell">
                <SelectValue placeholder={t('forms:placeholders.cellSelect')} />
              </SelectTrigger>
              <SelectContent>
                {cellOptions.map((option) => (
                  <SelectItem key={option} value={option}>
                    {option}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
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
              sector: sector.trim() || undefined,
              cell: cell.trim() || undefined,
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
                aria-label={t('dashboard:member.addSkill')}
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
                aria-label={t('forms:labels.schoolUniversity')}
                placeholder={t('forms:labels.schoolUniversity')}
                value={eduForm.institution}
                onChange={(e) => {
                  setEduForm({ ...eduForm, institution: e.target.value });
                  if (eduError) setEduError('');
                }}
              />
              <Input
                aria-label={t('dashboard:member.workspace.qualification')}
                placeholder={t('dashboard:member.workspace.qualification')}
                value={eduForm.qualification}
                onChange={(e) => {
                  setEduForm({ ...eduForm, qualification: e.target.value });
                  if (eduError) setEduError('');
                }}
              />
              <Input
                aria-label={t('forms:labels.fieldOfStudy')}
                placeholder={t('forms:labels.fieldOfStudy')}
                value={eduForm.fieldOfStudy}
                onChange={(e) => setEduForm({ ...eduForm, fieldOfStudy: e.target.value })}
              />
              <div className="flex gap-2">
                <Input
                  aria-label={t('dashboard:member.workspace.yearRangePlaceholder')}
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
            <Input aria-label={t('dashboard:member.workspace.documentTitle')} placeholder={t('dashboard:member.workspace.documentTitle')} value={docTitle} onChange={(e) => setDocTitle(e.target.value)} />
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
                aria-label={t('dashboard:member.workspace.projectTitle')}
                placeholder={t('dashboard:member.workspace.projectTitle')}
                value={projForm.title}
                onChange={(e) => {
                  setProjForm({ ...projForm, title: e.target.value });
                  if (projError) setProjError('');
                }}
              />
              <Input
                aria-label={t('dashboard:member.workspace.role')}
                placeholder={t('dashboard:member.workspace.role')}
                value={projForm.role}
                onChange={(e) => setProjForm({ ...projForm, role: e.target.value })}
              />
              <Input
                aria-label={t('dashboard:member.workspace.summary')}
                placeholder={t('dashboard:member.workspace.summary')}
                value={projForm.summary}
                onChange={(e) => {
                  setProjForm({ ...projForm, summary: e.target.value });
                  if (projError) setProjError('');
                }}
              />
              <div className="flex gap-2">
                <Input
                  aria-label={t('dashboard:member.workspace.year')}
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
                aria-label={t('dashboard:member.workspace.certificateName')}
                placeholder={t('dashboard:member.workspace.certificateName')}
                value={certForm.name}
                onChange={(e) => {
                  setCertForm({ ...certForm, name: e.target.value });
                  if (certError) setCertError('');
                }}
              />
              <Input
                aria-label={t('dashboard:member.workspace.issuingOrganization')}
                placeholder={t('dashboard:member.workspace.issuingOrganization')}
                value={certForm.organization}
                onChange={(e) => {
                  setCertForm({ ...certForm, organization: e.target.value });
                  if (certError) setCertError('');
                }}
              />
              <div className="flex gap-2">
                <Input
                  aria-label={t('dashboard:member.workspace.issuedDate')}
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

      <TabsContent value="privacy" className="max-w-xl space-y-5">
        <div className="space-y-4">
          <div>
            <h3 className="font-display text-lg font-bold text-[#174B3A]">
              {t('dashboard:member.tabs.privacy')}
            </h3>
            <p className="mt-1 text-sm leading-6 text-[#4B5A52]">
              {t('dashboard:member.privacyBanner')}
            </p>
          </div>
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
        </div>

        <div className="space-y-4 rounded-xl border border-[#DDE7E0] bg-[#F6F8F5] p-4 sm:p-5">
          <div>
            <h3 className="font-display text-lg font-bold text-[#174B3A]">
              {t('dashboard:member.displaySettings.title')}
            </h3>
            <p className="mt-1 text-sm leading-6 text-[#4B5A52]">
              {t('dashboard:member.displaySettings.description')}
            </p>
          </div>
          <div className="space-y-3">
            {(['showEmail', 'showProfileStrength', 'showActivityStats'] as const).map((key) => (
              <div
                key={key}
                className="flex items-center justify-between gap-4 rounded-lg border border-[#DDE7E0] bg-white p-4"
              >
                <Label htmlFor={`display-${key}`} className="cursor-pointer font-medium">
                  {t(`dashboard:member.displaySettings.${key}`)}
                </Label>
                <Switch
                  id={`display-${key}`}
                  checked={displaySettings[key]}
                  onCheckedChange={(val) => toggleDisplaySetting(key, val)}
                />
              </div>
            ))}
          </div>
        </div>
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

      <TabsContent value="attendance" className="space-y-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h2 className="font-display text-lg font-bold text-[#174B3A]">
              {t('dashboard:member.workspace.attendanceCheckInTitle')}
            </h2>
            <p className="mt-1 text-sm leading-6 text-[#4B5A52]">
              {t('dashboard:member.workspace.attendanceCheckInDescription')}
            </p>
          </div>
          <Button
            type="button"
            variant="ghost"
            className="h-auto min-h-11 shrink-0 whitespace-normal"
            onClick={() => setAttendanceNonce((current) => current + 1)}
            disabled={attendanceLoading || meetingsLoading}
          >
            <RefreshCw
              className={cn(
                'h-4 w-4',
                (attendanceLoading || meetingsLoading) && 'animate-spin'
              )}
              aria-hidden="true"
            />
            {t('common:refresh')}
          </Button>
        </div>

        {attendanceConfirmation && (
          <div
            role="status"
            className="rounded-xl border border-[#BFD6C7] bg-[#F1F6F2] p-4 sm:p-5"
          >
            <div className="flex items-start gap-3">
              <CheckCircle2
                className="mt-0.5 h-5 w-5 shrink-0 text-[#15803D]"
                aria-hidden="true"
              />
              <div className="min-w-0">
                <p className="font-display text-base font-bold text-[#174B3A]">
                  {t('dashboard:member.workspace.attendanceConfirmationTitle')}
                </p>
                <p className="mt-1 break-words font-mono text-lg font-bold text-[#174B3A]">
                  {attendanceConfirmation.id}
                </p>
                <p className="mt-1 text-sm text-[#4B5A52]">
                  {attendanceConfirmation.meetingTitle} ·{' '}
                  {formatMeetingDate(attendanceConfirmation.meetingDate)}
                </p>
              </div>
            </div>
          </div>
        )}

        {attendanceError && (
          <div
            role="alert"
            className="space-y-3 rounded-xl border border-red-200 bg-red-50 p-5"
          >
            <p className="text-sm text-red-800">{attendanceError}</p>
            <Button
              type="button"
              variant="outline"
              onClick={() => setAttendanceRetry((count) => count + 1)}
            >
              {t('common:retry')}
            </Button>
          </div>
        )}

        {meetingsError && (
          <div
            role="alert"
            className="space-y-3 rounded-xl border border-red-200 bg-red-50 p-5"
          >
            <p className="text-sm text-red-800">{meetingsError}</p>
            <Button
              type="button"
              variant="outline"
              onClick={() => setAttendanceNonce((current) => current + 1)}
            >
              {t('common:retry')}
            </Button>
          </div>
        )}

        <div className="space-y-2">
          <Label htmlFor="member-attendance-meeting">
            {t('dashboard:member.workspace.attendanceSelectMeeting')}
          </Label>
          <Select
            value={selectedMeetingId}
            onValueChange={(value) => {
              setSelectedMeetingId(value);
              setAttendanceConfirmation(null);
            }}
            disabled={meetingsLoading || meetings.length === 0}
          >
            <SelectTrigger id="member-attendance-meeting" aria-required="true">
              <SelectValue
                placeholder={
                  meetingsLoading
                    ? t('common:loading')
                    : t('forms:attendance.selectMeeting')
                }
              />
            </SelectTrigger>
            <SelectContent className="max-h-64">
              {meetings.map((meeting) => (
                <SelectItem
                  key={meeting.id}
                  value={meeting.id}
                  className="whitespace-normal"
                >
                  {meeting.title} · {formatMeetingDate(meeting.meetingDate)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {!meetingsLoading && !meetingsError && meetings.length === 0 && (
            <p className="text-xs leading-relaxed text-[#4B5A52]">
              {t('forms:attendance.noMeetings')}
            </p>
          )}
        </div>

        {alreadyConfirmedForSelected && (
          <p
            role="status"
            className="rounded-xl border border-[#BFD6C7] bg-[#F1F6F2] p-4 text-sm font-semibold text-[#174B3A]"
          >
            {t('dashboard:member.workspace.attendanceAlreadyConfirmed')}
          </p>
        )}

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <button
            type="button"
            aria-pressed={attendanceMode === 'new'}
            onClick={() => selectAttendanceMode('new')}
            className={cn(
              'rounded-xl border p-4 text-left transition',
              attendanceMode === 'new'
                ? 'border-[#174B3A] bg-[#F1F6F2] ring-1 ring-[#174B3A]'
                : 'border-[#DDE7E0] bg-white hover:border-[#174B3A]'
            )}
          >
            <span className="flex items-center gap-2 font-display text-sm font-bold text-[#174B3A]">
              <UserRound className="h-4 w-4" aria-hidden="true" />
              {t('dashboard:member.workspace.attendanceNewMode')}
            </span>
            <span className="mt-1 block text-xs leading-5 text-[#4B5A52]">
              {t('dashboard:member.workspace.attendanceNewModeHint')}
            </span>
          </button>
          <button
            type="button"
            aria-pressed={attendanceMode === 'returning'}
            onClick={() => selectAttendanceMode('returning')}
            className={cn(
              'rounded-xl border p-4 text-left transition',
              attendanceMode === 'returning'
                ? 'border-[#174B3A] bg-[#F1F6F2] ring-1 ring-[#174B3A]'
                : 'border-[#DDE7E0] bg-white hover:border-[#174B3A]'
            )}
          >
            <span className="flex items-center gap-2 font-display text-sm font-bold text-[#174B3A]">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              {t('dashboard:member.workspace.attendanceReturningMode')}
            </span>
            <span className="mt-1 block text-xs leading-5 text-[#4B5A52]">
              {t('dashboard:member.workspace.attendanceReturningModeHint')}
            </span>
          </button>
        </div>

        {attendanceMode === 'new' ? (
          <form
            onSubmit={submitNewAttendance}
            className="space-y-4 rounded-xl border border-[#DDE7E0] bg-[#F9FBF9] p-4 sm:p-5"
          >
            <div className="grid grid-cols-1 gap-2 rounded-lg border border-[#DDE7E0] bg-white p-3 text-sm sm:grid-cols-2">
              <p>
                <span className="font-semibold text-[#174B3A]">
                  {t('forms:attendance.fullName')}:
                </span>{' '}
                {member.fullName}
              </p>
              <p>
                <span className="font-semibold text-[#174B3A]">
                  {t('forms:attendance.phone')}:
                </span>{' '}
                {member.phone}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="member-attendance-age">
                  {t('forms:attendance.age')} *
                </Label>
                <Input
                  id="member-attendance-age"
                  type="number"
                  min={5}
                  max={120}
                  inputMode="numeric"
                  required
                  value={attendanceForm.age}
                  onChange={(event) => updateAttendanceForm('age', event.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="member-attendance-village">
                  {t('forms:attendance.village')} *
                </Label>
                <Input
                  id="member-attendance-village"
                  autoComplete="address-level3"
                  required
                  value={attendanceForm.village}
                  onChange={(event) => updateAttendanceForm('village', event.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="member-attendance-education">
                  {t('forms:attendance.education')} *
                </Label>
                <Select
                  value={attendanceForm.education}
                  onValueChange={(value) => updateAttendanceForm('education', value)}
                >
                  <SelectTrigger id="member-attendance-education" aria-required="true">
                    <SelectValue placeholder={t('forms:attendance.educationPlaceholder')} />
                  </SelectTrigger>
                  <SelectContent>
                    {['primary', 'lower_secondary', 'upper_secondary', 'technical_vocational', 'university', 'other'].map(
                      (level) => (
                        <SelectItem key={level} value={level}>
                          {t(`forms:attendance.educationOptions.${level}`)}
                        </SelectItem>
                      )
                    )}
                  </SelectContent>
                </Select>
                {attendanceForm.education === 'other' && (
                  <Input
                    aria-label={t('forms:attendance.otherEducation')}
                    placeholder={t('forms:attendance.otherEducationPlaceholder')}
                    required
                    value={attendanceForm.otherEducation}
                    onChange={(event) =>
                      updateAttendanceForm('otherEducation', event.target.value)
                    }
                  />
                )}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="member-attendance-employment">
                  {t('forms:attendance.employmentStatus')} *
                </Label>
                <Select
                  value={attendanceForm.employmentStatus}
                  onValueChange={(value) =>
                    updateAttendanceForm('employmentStatus', value)
                  }
                >
                  <SelectTrigger id="member-attendance-employment" aria-required="true">
                    <SelectValue placeholder={t('forms:attendance.employmentStatus')} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="employed">
                      {t('forms:attendance.employmentOptions.employed')}
                    </SelectItem>
                    <SelectItem value="not-employed">
                      {t('forms:attendance.employmentOptions.notEmployed')}
                    </SelectItem>
                    <SelectItem value="self-employed">
                      {t('forms:attendance.employmentOptions.selfEmployed')}
                    </SelectItem>
                    <SelectItem value="student">
                      {t('forms:attendance.employmentOptions.student')}
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <Button
              type="submit"
              variant="accent"
              size="lg"
              className="w-full rounded-xl"
              disabled={
                attendanceSubmitting ||
                !selectedMeeting ||
                alreadyConfirmedForSelected
              }
            >
              {attendanceSubmitting
                ? t('forms:attendance.submitting')
                : t('dashboard:member.workspace.attendanceConfirmButton')}
            </Button>
          </form>
        ) : (
          <div className="space-y-4 rounded-xl border border-[#DDE7E0] bg-[#F9FBF9] p-4 sm:p-5">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#174B3A]">
                {t('dashboard:member.workspace.attendanceProfileDetails')}
              </p>
              <dl className="mt-2 grid grid-cols-1 gap-2 text-sm sm:grid-cols-2">
                <div>
                  <dt className="font-semibold text-[#174B3A]">
                    {t('forms:attendance.fullName')}
                  </dt>
                  <dd className="text-[#0B100D]">{member.fullName}</dd>
                </div>
                <div>
                  <dt className="font-semibold text-[#174B3A]">
                    {t('forms:attendance.phone')}
                  </dt>
                  <dd className="text-[#0B100D]">{member.phone}</dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="font-semibold text-[#174B3A]">
                    {t('dashboard:member.workspace.attendanceLocation')}
                  </dt>
                  <dd className="text-[#0B100D]">
                    {[member.cell, member.sector, member.district]
                      .filter(Boolean)
                      .join(', ') || '—'}
                  </dd>
                </div>
              </dl>
            </div>
            <p className="text-xs leading-5 text-[#4B5A52]">
              {attendance.length > 0
                ? t('dashboard:member.workspace.attendanceSavedDetailsNote')
                : t('dashboard:member.workspace.attendanceNoHistory')}
            </p>
            <Button
              type="button"
              variant="accent"
              size="lg"
              className="w-full rounded-xl"
              onClick={() => void confirmAttendanceWithSavedDetails()}
              disabled={
                attendanceSubmitting ||
                !selectedMeeting ||
                alreadyConfirmedForSelected ||
                attendance.length === 0
              }
            >
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              {attendanceSubmitting
                ? t('dashboard:member.workspace.attendanceConfirming')
                : t('dashboard:member.workspace.attendanceConfirmButton')}
            </Button>
          </div>
        )}
      </TabsContent>
            </Tabs>
          </div>
        </main>
      </div>
    </div>
  );
}
