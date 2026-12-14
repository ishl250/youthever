import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { ArrowRight, ShieldCheck, UserPlus } from 'lucide-react';
import { Button } from '@/src/components/ui/button';
import { Input } from '@/src/components/ui/input';
import { Label } from '@/src/components/ui/label';
import { PageLoader } from '@/src/components/ui/PageLoader';
import { LanguageSwitcher } from '@/src/components/navigation/LanguageSwitcher';
import { useAuth } from '@/src/app/authContext';
import { adminApi } from '@/src/services/api';
import { useDocumentMeta } from '@/src/hooks/useDocumentMeta';
import { COOKIE_SESSION_SENTINEL } from '@/src/lib/sessionCookies';

export function AdminRegisterPage() {
  const navigate = useNavigate();
  const { adminToken, adminRestoring, setAdminSession } = useAuth();
  const [checking, setChecking] = useState(true);
  const [registrationOpen, setRegistrationOpen] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passcode, setPasscode] = useState('');

  useDocumentMeta({ title: 'Create administrator account' });

  useEffect(() => {
    if (adminRestoring) return;
    if (adminToken) {
      navigate('/admin/dashboard', { replace: true });
      return;
    }
    adminApi
      .getAuthStatus()
      .then((status) => {
        setRegistrationOpen(status.registrationOpen);
        if (status.authenticated && status.user) {
          setAdminSession(adminToken || COOKIE_SESSION_SENTINEL, status.user);
          navigate('/admin/dashboard', { replace: true });
        }
      })
      .catch(() => setRegistrationOpen(false))
      .finally(() => setChecking(false));
  }, [adminRestoring, adminToken, navigate, setAdminSession]);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (name.trim().length < 2 || !email.includes('@') || password.length < 8) {
      toast.error('Enter your name, a valid email, and a password of at least 8 characters.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await adminApi.registerAdmin({
        name: name.trim(),
        email: email.trim(),
        password,
        passcode: passcode.trim() || undefined,
      });
      setAdminSession(res.token, res.user);
      toast.success('Administrator account created');
      navigate('/admin/dashboard', { replace: true });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not create administrator account');
    } finally {
      setSubmitting(false);
    }
  };

  if (checking || adminRestoring) {
    return <PageLoader label="Checking registration" detail="Verifying administrator access" />;
  }

  return (
    <main id="main-content" tabIndex={-1} className="min-h-screen bg-[#F6F8F5] px-4 py-10 outline-none sm:px-6 sm:py-14">
      <div className="mx-auto w-full max-w-xl space-y-5">
        <div className="flex items-center justify-between gap-3">
          <Link to="/" className="text-sm font-bold text-[#174B3A] hover:text-[#15803D]">
            ← Back to home
          </Link>
          <LanguageSwitcher />
        </div>

        <section className="rounded-2xl border border-[#DDE7E0] bg-white p-6 shadow-sm sm:p-9">
          <div className="mb-6 flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#174B3A] text-white">
              <UserPlus className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#15803D]">
                Administrator access
              </p>
              <h1 className="mt-1 font-display text-2xl font-extrabold text-[#0B100D] sm:text-3xl">
                Create an account
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-[#4B5A52]">
                New accounts start with the membership reviewer role. A primary administrator can
                adjust your role and permissions from Settings.
              </p>
            </div>
          </div>

          {!registrationOpen ? (
            <div className="rounded-xl border border-[#C9E8D4] bg-[#E8F6ED] p-5 text-sm text-[#174B3A]">
              Public administrator registration is currently closed. Ask a primary administrator
              to create your account.
            </div>
          ) : (
            <form onSubmit={submit} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="reg-name">Full name</Label>
                <Input
                  id="reg-name"
                  required
                  autoComplete="name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Foundation Administrator"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="reg-email">Email address</Label>
                <Input
                  id="reg-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="admin@youthevertaskforce.org"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="reg-password">Password</Label>
                <Input
                  id="reg-password"
                  type="password"
                  required
                  minLength={8}
                  autoComplete="new-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="At least 8 characters"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="reg-passcode">Registration passcode (if required)</Label>
                <Input
                  id="reg-passcode"
                  type="password"
                  autoComplete="off"
                  value={passcode}
                  onChange={(event) => setPasscode(event.target.value)}
                  placeholder="Provided by the foundation"
                />
              </div>
              <Button
                type="submit"
                variant="accent"
                size="lg"
                className="w-full rounded-xl"
                disabled={submitting}
              >
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                <span>{submitting ? 'Creating account...' : 'Create administrator account'}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </form>
          )}

          <p className="mt-6 text-center text-sm text-[#4B5A52]">
            Already have access?{' '}
            <Link to="/admin/login" className="font-bold text-[#174B3A] hover:underline">
              Sign in
            </Link>
          </p>
        </section>
      </div>
    </main>
  );
}
