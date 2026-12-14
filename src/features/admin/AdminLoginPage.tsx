import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import { Button } from '@/src/components/ui/button';
import { Input } from '@/src/components/ui/input';
import { Label } from '@/src/components/ui/label';
import { LanguageSwitcher } from '@/src/components/navigation/LanguageSwitcher';
import { ResponsiveImage } from '@/src/components/ui/ResponsiveImage';
import { useAuth } from '@/src/app/authContext';
import { adminApi, type AdminAuthStatus } from '@/src/services/api';
import { useDocumentMeta } from '@/src/hooks/useDocumentMeta';
import { COOKIE_SESSION_SENTINEL } from '@/src/lib/sessionCookies';

const HERO_LIBRARY_IMG = '/src/assets/images/hero_rwandan_youth_library_1795455207752.jpg';

export function AdminLoginPage() {
  const { t } = useTranslation(['dashboard', 'forms', 'common', 'navigation']);
  const navigate = useNavigate();
  const location = useLocation();
  const { adminToken, adminRestoring, setAdminSession } = useAuth();
  const [status, setStatus] = useState<AdminAuthStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [statusError, setStatusError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [statusRetryCount, setStatusRetryCount] = useState(0);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const requestedPath = (location.state as { from?: unknown } | null)?.from;
  const redirectPath =
    typeof requestedPath === 'string' &&
    requestedPath.startsWith('/admin/') &&
    !requestedPath.startsWith('//')
      ? requestedPath
      : '/admin/dashboard';

  useDocumentMeta({ title: t('dashboard:admin.loginTitle') });

  useEffect(() => {
    if (adminRestoring) return;
    if (adminToken) {
      navigate(redirectPath, { replace: true });
      return;
    }
    let cancelled = false;
    setLoading(true);
    setStatus(null);
    adminApi
      .getAuthStatus(adminToken)
      .then((res) => {
        if (cancelled) return;
        setStatus(res);
        setStatusError(null);
        if (res.authenticated && res.user) {
          setAdminSession(adminToken || COOKIE_SESSION_SENTINEL, res.user);
          navigate(redirectPath, { replace: true });
        }
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        console.error('Unable to verify administrator setup.', error);
        setStatusError(error instanceof Error ? error.message : t('dashboard:admin.apiUnavailableDescription'));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [adminRestoring, adminToken, navigate, redirectPath, statusRetryCount]);

  const handleBootstrap = async (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2 || !email.includes('@') || password.length < 8) {
      toast.error(t('forms:errors.passwordMin'));
      return;
    }
    setSubmitting(true);
    try {
      const res = await adminApi.bootstrapAdmin({
        name: name.trim(),
        email: email.trim(),
        password,
      });
      setAdminSession(res.token, res.user);
      navigate(redirectPath, { replace: true });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t('common:errorLoading'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password) return;
    setSubmitting(true);
    try {
      const res = await adminApi.login({ email: email.trim() || undefined, password });
      setAdminSession(res.token, res.user);
      navigate(redirectPath, { replace: true });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t('common:errorLoading'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main id="main-content" tabIndex={-1} className="min-h-screen bg-[#F6F8F5] flex flex-col justify-center py-12 px-4 outline-none sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-5xl space-y-6">
        <div className="flex items-center justify-between">
          <Link
            to="/"
            className="text-sm font-bold text-[#174B3A] hover:text-[#15803D] transition-colors"
          >
            ← {t('navigation:home')}
          </Link>
          <LanguageSwitcher />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Left Institutional Governance Panel matching Home page */}
          <div className="lg:col-span-5 rounded-2xl bg-[#174B3A] text-white p-7 sm:p-8 flex flex-col justify-between space-y-6">
            <div className="space-y-5">
              <div className="aspect-[16/10] rounded-xl overflow-hidden border border-white/15 bg-[#0E3628]">
                <ResponsiveImage
                  src={HERO_LIBRARY_IMG}
                  alt={t('dashboard:admin.loginTitle')}
                  fallbackTitle={t('dashboard:admin.brandLabel')}
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#16A34A] mb-1.5">
                  {t('dashboard:admin.brandLabel')}
                </p>
                <h2 className="font-display text-2xl font-extrabold text-white leading-tight">
                  Youth Ever Taskforce Foundation
                </h2>
              </div>
              <p className="text-sm text-white/85 leading-relaxed">
                {t('dashboard:admin.humanReviewNote')}
              </p>
            </div>

            <p className="text-xs text-white/75 pt-4 border-t border-white/15">
              {t('common:location')}
            </p>
          </div>

          {/* Right Admin Credential Form */}
          <div className="lg:col-span-7 rounded-2xl border border-[#DDE7E0] bg-white p-7 sm:p-10 flex flex-col justify-center space-y-6">
            <div className="space-y-2.5">
              <div className="h-12 w-12 rounded-xl bg-[#174B3A] text-white flex items-center justify-center">
                <ShieldCheck className="h-5 w-5" aria-hidden="true" />
              </div>
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0B100D]">
                {!loading && status && !status.adminConfigured
                  ? t('dashboard:admin.setupTitle')
                  : t('dashboard:admin.loginTitle')}
              </h1>
              <p className="text-sm text-[#4B5A52] leading-relaxed">
                {!loading && status && !status.adminConfigured
                  ? t('dashboard:admin.setupSubtitle')
                  : t('dashboard:admin.loginSubtitle')}
              </p>
            </div>

            {loading ? (
              <div className="space-y-2 text-sm text-[#4B5A52]">
                <p>{t('common:loading')}</p>
                <p className="text-xs leading-relaxed text-[#6B7A72]">
                  {t('dashboard:admin.wakingApi')}
                </p>
              </div>
            ) : statusError ? (
              <div role="alert" className="space-y-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-900">
                <p>{t('dashboard:admin.apiUnavailableDescription')}</p>
                {statusError && statusError !== t('dashboard:admin.apiUnavailableDescription') && (
                  <p className="break-words rounded-md bg-white/70 px-3 py-2 text-xs text-[#7F1D1D]">
                    {statusError}
                  </p>
                )}
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setStatusRetryCount((count) => count + 1)}
                >
                  {t('dashboard:admin.retryConnection')}
                </Button>
              </div>
            ) : status && !status.adminConfigured ? (
              <form onSubmit={handleBootstrap} className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="adm-name">{t('forms:labels.fullName')}</Label>
                  <Input
                    id="adm-name"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Foundation Administrator"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="adm-email">{t('forms:labels.email')}</Label>
                  <Input
                    id="adm-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@youthevertaskforce.org"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="adm-pass">{t('forms:labels.password')}</Label>
                  <Input
                    id="adm-pass"
                    type="password"
                    required
                    minLength={8}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
                <Button
                  type="submit"
                  variant="accent"
                  size="lg"
                  className="w-full rounded-xl"
                  disabled={submitting}
                >
                  <span>{t('dashboard:admin.claimAdminBtn')}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </form>
            ) : (
              <form onSubmit={handleLogin} className="space-y-5">
                {!status?.hasEnvPasscode && (
                  <div className="space-y-1.5">
                    <Label htmlFor="adm-login-email">{t('forms:labels.email')}</Label>
                    <Input
                      id="adm-login-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="admin@youthevertaskforce.org"
                    />
                  </div>
                )}
                <div className="space-y-1.5">
                  <Label htmlFor="adm-login-pass">{t('forms:labels.password')}</Label>
                  <Input
                    id="adm-login-pass"
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
                <Button
                  type="submit"
                  variant="accent"
                  size="lg"
                  className="w-full rounded-xl"
                  disabled={submitting}
                >
                  <span>{t('dashboard:admin.signInBtn')}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </form>
            )}

            {status?.registrationOpen && (
              <p className="border-t border-[#E6EDE9] pt-5 text-center text-sm text-[#4B5A52]">
                Need administrator access?{' '}
                <Link to="/admin/register" className="font-bold text-[#174B3A] hover:underline">
                  Create an account
                </Link>
              </p>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
