import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import {
  ArrowRight,
  Download,
  Facebook,
  Instagram,
  Linkedin,
  LockKeyhole,
  Mail,
  MapPin,
  Phone,
  Twitter,
  Youtube,
} from 'lucide-react';
import { usePwaInstall } from '@/src/hooks/usePwaInstall';
import { Button } from '@/src/components/ui/button';
import { Input } from '@/src/components/ui/input';
import { publicApi } from '@/src/services/api';
import { usePublicBootstrap } from '@/src/hooks/useFoundationData';

export function Footer() {
  const { t } = useTranslation(['navigation', 'forms', 'common']);
  const { data } = usePublicBootstrap();
  const { isInstalled, install } = usePwaInstall();
  const year = new Date().getFullYear();
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const socialLinks = [
    { label: 'YouTube', href: data?.settings?.socialLinks?.youtube, Icon: Youtube },
    { label: 'Instagram', href: data?.settings?.socialLinks?.instagram, Icon: Instagram },
    { label: 'LinkedIn', href: data?.settings?.socialLinks?.linkedin, Icon: Linkedin },
    { label: 'X', href: data?.settings?.socialLinks?.x, Icon: Twitter },
    { label: 'Facebook', href: data?.settings?.socialLinks?.facebook, Icon: Facebook },
  ].flatMap((social) => {
    const href = social.href?.trim();
    if (!href) return [];
    try {
      const url = new URL(href);
      if (!['http:', 'https:'].includes(url.protocol)) return [];
      return [{ ...social, href: url.toString() }];
    } catch {
      return [];
    }
  });

  const handleInstallApp = async () => {
    if (isInstalled) {
      toast.info(t('common:installPrompt.installed'));
      return;
    }
    const outcome = await install();
    if (outcome === 'accepted') {
      toast.success(t('common:installPrompt.installed'));
    } else if (outcome === 'unavailable') {
      toast.info(t('common:installPrompt.instructions'));
    } else if (outcome === 'failed') {
      toast.error(t('common:installPrompt.failure'));
    }
  };

  const handleStayConnected = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      toast.error(t('forms:errors.emailInvalid'));
      return;
    }
    setSubmitting(true);
    try {
      await publicApi.submitContact({
        fullName: 'Newsletter & Updates Subscriber',
        email: trimmed,
        inquiryType: 'general',
        subject: 'Stay Connected — Foundation Updates Request',
        message: `Subscriber requested institutional briefings and program announcements via ${trimmed}.`,
      });
      setEmail('');
      toast.success(t('navigation:footer.stayConnectedSuccess'));
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t('common:errorLoading'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <footer className="mt-auto w-full bg-[#174B3A] font-light text-white">
      {/* Join band */}
      <div className="border-b border-white/15">
        <div className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-5 px-4 py-10 text-center sm:flex-row sm:text-left md:px-8">
          <div className="space-y-1">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#86EFAC]">
              {t('navigation:footer.stayConnectedKicker')}
            </p>
            <h2 className="font-display text-xl font-semibold text-white sm:text-2xl">
              {t('navigation:footer.joinBandTitle')}
            </h2>
          </div>
          <Button asChild variant="accent" size="lg" className="shrink-0">
            <Link to="/member?mode=register">
              {t('navigation:becomeMember')}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </Button>
        </div>
      </div>

      {/* Main columns */}
      <div className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-10 px-4 py-12 sm:grid-cols-2 md:px-8 lg:grid-cols-4">
        <div className="flex flex-col items-center gap-4 text-center sm:items-start sm:text-left">
          <Link to="/" className="inline-flex items-center gap-2.5">
            <img
              src="/yetf-logo.svg"
              alt=""
              aria-hidden="true"
              className="h-[34px] w-[34px] rounded-lg"
            />
            <span className="font-display text-base font-semibold tracking-tight text-white">
              Youth Ever Taskforce
            </span>
          </Link>
          <p className="max-w-sm text-sm leading-relaxed text-white/75">
            {t('navigation:footer.description')}
          </p>
          {socialLinks.length > 0 && (
            <nav aria-label={t('navigation:footer.socialMedia')} className="flex items-center gap-2.5">
              {socialLinks.map(({ label, href, Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={t('navigation:footer.visitSocial', { network: label })}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-[#3DDC84] hover:text-[#0B100D]"
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </a>
              ))}
            </nav>
          )}
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleInstallApp}
            className="border-white/30 bg-white/10 text-white hover:bg-white/20 hover:text-white"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            {t('common:installPrompt.footerAction')}
          </Button>
        </div>

        <div className="flex flex-col items-center gap-4 sm:items-start">
          <h3 className="font-display text-base font-semibold text-white">
            {t('navigation:footer.contactTitle')}
          </h3>
          <ul className="flex flex-col items-center gap-2.5 text-sm text-white/80 sm:items-start">
            <li className="flex items-center gap-2.5">
              <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#3DDC84] text-[#0B100D]">
                <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
              <span>{t('navigation:footer.hqLabel')}</span>
            </li>
            <li className="flex items-center gap-2.5">
              <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#3DDC84] text-[#0B100D]">
                <Mail className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
              <a href="mailto:contact@youthevertaskforce.org" className="hover:text-white">
                contact@youthevertaskforce.org
              </a>
            </li>
            <li className="flex items-center gap-2.5">
              <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#3DDC84] text-[#0B100D]">
                <Phone className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
              <a href="tel:0787377750" className="hover:text-white">
                0787377750
              </a>
            </li>
          </ul>
        </div>

        <div className="flex flex-col items-center gap-4 sm:items-start">
          <h3 id="footer-quick-links" className="font-display text-base font-semibold text-white">
            {t('navigation:footer.quickLinks')}
          </h3>
          <nav aria-labelledby="footer-quick-links">
            <ul className="flex flex-col items-center gap-2 text-sm text-white/80 sm:items-start">
            <li>
              <Link to="/about" className="transition-colors hover:text-[#3DDC84]">
                {t('navigation:about')}
              </Link>
            </li>
            <li>
              <Link to="/programs" className="transition-colors hover:text-[#3DDC84]">
                {t('navigation:programs')}
              </Link>
            </li>
            <li>
              <Link to="/impact" className="transition-colors hover:text-[#3DDC84]">
                {t('navigation:impact')}
              </Link>
            </li>
            <li>
              <Link to="/opportunities" className="transition-colors hover:text-[#3DDC84]">
                {t('navigation:opportunities')}
              </Link>
            </li>
            <li>
              <Link to="/news" className="transition-colors hover:text-[#3DDC84]">
                {t('navigation:news')}
              </Link>
            </li>
            <li>
              <Link to="/gallery" className="transition-colors hover:text-[#3DDC84]">
                {t('navigation:gallery')}
              </Link>
            </li>
            <li>
              <Link to="/member" className="transition-colors hover:text-[#3DDC84]">
                {t('navigation:memberPortal')}
              </Link>
            </li>
          </ul>
          </nav>
        </div>

        <div className="flex w-full flex-col items-start gap-4">
          <h3 className="w-full text-center font-display text-base font-semibold text-white sm:text-left">
            {t('navigation:footer.stayConnectedKicker')}
          </h3>
          <form onSubmit={handleStayConnected} className="flex w-full flex-col gap-3">
            <Input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={t('navigation:footer.stayConnectedPlaceholder')}
              aria-label={t('navigation:footer.stayConnectedPlaceholder')}
              className="h-11 w-full rounded-full border-white/20 bg-white px-4 text-xs text-[#0B100D] placeholder:text-[#4B5A52]"
            />
            <Button
              type="submit"
              variant="accent"
              size="sm"
              disabled={submitting}
              className="w-full sm:w-auto"
            >
              {submitting ? t('common:submitting') : t('navigation:footer.stayConnectedButton')}
            </Button>
          </form>
          <p className="text-xs leading-relaxed text-white/60">
            {t('navigation:footer.stayConnectedNote')}
          </p>
        </div>
      </div>

      {/* Accent bottom bar */}
      <div className="bg-[#3DDC84] py-4 text-[#0B100D]">
        <div className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-3 px-4 text-xs font-medium md:flex-row md:px-8">
          <p>
            © {year} Youth Ever Taskforce Foundation. {t('navigation:footer.rightsReserved')}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
            <Link to="/privacy-policy" className="hover:underline">
              {t('navigation:footer.privacyPolicy')}
            </Link>
            <Link to="/terms-of-use" className="hover:underline">
              {t('navigation:footer.termsOfUse')}
            </Link>
            <Link to="/data-protection" className="hover:underline">
              {t('navigation:footer.dataProtection')}
            </Link>
            <Link
              to="/admin/login"
              aria-label={t('navigation:adminPortal')}
              title={t('navigation:adminPortal')}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full transition-colors hover:bg-[#174B3A] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#174B3A] focus-visible:ring-offset-2 focus-visible:ring-offset-[#3DDC84]"
            >
              <LockKeyhole className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
          <p className="font-display text-xs font-semibold">{t('common:tagline')}</p>
          <a
            href="https://ishconnect.rw/"
            target="_blank"
            rel="noopener noreferrer"
            className="whitespace-nowrap transition-opacity hover:opacity-75"
          >
            Dev by Ish
          </a>
        </div>
      </div>
    </footer>
  );
}
