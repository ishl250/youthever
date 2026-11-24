import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { ArrowRight, Instagram, Linkedin, Mail, MapPin, Phone, Youtube } from 'lucide-react';
import { Button } from '@/src/components/ui/button';
import { Input } from '@/src/components/ui/input';
import { ResponsiveImage } from '@/src/components/ui/ResponsiveImage';
import { publicApi } from '@/src/services/api';
import { usePublicBootstrap } from '@/src/hooks/useFoundationData';

const GALLERY_IMAGES = [
  {
    src: '/src/assets/images/hero_rwandan_youth_library_1795455207752.jpg',
    to: '/gallery',
    alt: 'Youth library study collaboration',
  },
  {
    src: '/src/assets/images/leadership_workshop_rwanda_1795455207600.jpg',
    to: '/gallery',
    alt: 'Youth leadership workshop session',
  },
  {
    src: '/src/assets/images/youth_entrepreneurs_rwanda_1795455207513.jpg',
    to: '/gallery',
    alt: 'Young entrepreneurs planning enterprise ideas',
  },
  {
    src: '/src/assets/images/youth_tech_innovation_1795455207660.jpg',
    to: '/gallery',
    alt: 'Technology and innovation mentoring session',
  },
];

export function Footer() {
  const { t } = useTranslation(['navigation', 'forms', 'common']);
  const { data } = usePublicBootstrap();
  const year = new Date().getFullYear();
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const socialLinks = [
    { label: 'YouTube', href: data?.settings?.socialLinks?.youtube, Icon: Youtube },
    { label: 'Instagram', href: data?.settings?.socialLinks?.instagram, Icon: Instagram },
    { label: 'LinkedIn', href: data?.settings?.socialLinks?.linkedin, Icon: Linkedin },
  ].flatMap((social) => {
    const href = social.href?.trim();
    if (!href || !/^https?:\/\/\S+$/i.test(href)) return [];
    const path = href.replace(/^https?:\/\/[^/?#]+/i, '').split(/[?#]/, 1)[0];
    if (!path || path === '/') return [];
    return [{ ...social, href }];
  });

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
    <footer className="bg-[#174B3A] text-white border-t border-white/10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 lg:py-16">
        {/* Top Elora-style Stay Connected bar */}
        <div className="pb-12 border-b border-white/15 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5">
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#F28C28] mb-2">
              {t('navigation:footer.stayConnectedKicker')}
            </p>
            <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-white leading-tight">
              {t('navigation:footer.stayConnectedTitle')}
            </h3>
          </div>

          <div className="lg:col-span-7">
            <form onSubmit={handleStayConnected} className="flex flex-col sm:flex-row gap-3">
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t('navigation:footer.stayConnectedPlaceholder')}
                aria-label={t('navigation:footer.stayConnectedPlaceholder')}
                className="h-12 flex-1 rounded-lg border-white/20 bg-white text-[#222C29] placeholder:text-[#4D5B56]"
              />
              <Button
                type="submit"
                variant="accent"
                size="lg"
                disabled={submitting}
                className="h-12 rounded-lg px-7"
              >
                {submitting ? t('common:submitting') : t('navigation:footer.stayConnectedButton')}
              </Button>
            </form>
            <p className="mt-2.5 text-xs text-white/70">
              {t('navigation:footer.stayConnectedNote')}
            </p>
          </div>
        </div>

        {/* Middle 4-column editorial footer */}
        <div className="py-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-4 space-y-4">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <svg width="30" height="30" viewBox="0 0 32 32" fill="none" aria-hidden="true">
                <rect width="32" height="32" rx="6" fill="#FFFFFF" />
                <path
                  d="M9 10L16 18L23 10M16 18V24"
                  stroke="#174B3A"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle cx="16" cy="8.5" r="2" fill="#F28C28" />
              </svg>
              <span className="font-display text-lg font-extrabold tracking-tight text-white">
                Youth Ever Taskforce
              </span>
            </Link>
            <p className="text-sm leading-relaxed text-white/80 max-w-sm">
              {t('navigation:footer.description')}
            </p>
            <ul className="space-y-2 text-xs text-white/80 pt-1">
              <li className="flex items-center gap-2">
                <MapPin className="h-3.5 w-3.5 text-[#F28C28] shrink-0" aria-hidden="true" />
                <span>{t('navigation:footer.hqLabel')}</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-3.5 w-3.5 text-[#F28C28] shrink-0" aria-hidden="true" />
                <a href="mailto:contact@youthevertaskforce.org" className="hover:text-white">
                  contact@youthevertaskforce.org
                </a>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="h-3.5 w-3.5 text-[#F28C28] shrink-0" aria-hidden="true" />
                <a href="tel:0787377750" className="hover:text-white">0787377750</a>
              </li>
            </ul>
            {socialLinks.length > 0 && (
              <nav aria-label="Social media" className="flex items-center gap-3 pt-1">
                {socialLinks.map(({ label, href, Icon }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Visit YETF on ${label}`}
                    className="rounded-full border border-white/20 p-2 text-white/85 transition-colors hover:border-[#F28C28] hover:text-[#F28C28]"
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </a>
                ))}
              </nav>
            )}
          </div>

          <div className="lg:col-span-2">
            <h4 className="font-display text-xs font-bold uppercase tracking-[0.12em] text-white/70 mb-4">
              {t('navigation:footer.quickLinks')}
            </h4>
            <ul className="space-y-2.5 text-sm text-white/85">
              <li>
                <Link to="/about" className="hover:text-[#F28C28] transition-colors">
                  {t('navigation:about')}
                </Link>
              </li>
              <li>
                <Link to="/about#team" className="hover:text-[#F28C28] transition-colors">
                  {t('navigation:footer.teamLink')}
                </Link>
              </li>
              <li>
                <Link to="/programs" className="hover:text-[#F28C28] transition-colors">
                  {t('navigation:programs')}
                </Link>
              </li>
              <li>
                <Link to="/impact" className="hover:text-[#F28C28] transition-colors">
                  {t('navigation:impact')}
                </Link>
              </li>
              <li>
                <Link to="/opportunities" className="hover:text-[#F28C28] transition-colors">
                  {t('navigation:opportunities')}
                </Link>
              </li>
              <li>
                <Link to="/news" className="hover:text-[#F28C28] transition-colors">
                  {t('navigation:news')}
                </Link>
              </li>
              <li>
                <Link to="/gallery" className="hover:text-[#F28C28] transition-colors">
                  {t('navigation:gallery')}
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h4 className="font-display text-xs font-bold uppercase tracking-[0.12em] text-white/70 mb-4">
              {t('navigation:getInvolved')}
            </h4>
            <ul className="space-y-2.5 text-sm text-white/85">
              <li>
                <Link to="/get-involved" className="hover:text-[#F28C28] transition-colors">
                  {t('navigation:becomeMember')}
                </Link>
              </li>
              <li>
                <Link to="/member" className="hover:text-[#F28C28] transition-colors">
                  {t('navigation:memberPortal')}
                </Link>
              </li>
              <li>
                <Link to="/what-we-do" className="hover:text-[#F28C28] transition-colors">
                  {t('navigation:whatWeDo')}
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-[#F28C28] transition-colors">
                  {t('navigation:contact')}
                </Link>
              </li>
              <li>
                <Link to="/admin/login" className="hover:text-[#F28C28] transition-colors">
                  {t('navigation:adminPortal')}
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h4 className="font-display text-xs font-bold uppercase tracking-[0.12em] text-white/70 mb-4">
              {t('navigation:footer.galleryTitle')}
            </h4>
            <div className="grid grid-cols-2 gap-2.5">
              {GALLERY_IMAGES.map((img) => (
                <Link
                  key={img.src}
                  to={img.to}
                  className="aspect-[4/3] rounded-lg overflow-hidden bg-[#103529] border border-white/10 hover:border-[#F28C28] transition-colors"
                >
                  <ResponsiveImage
                    src={img.src}
                    alt={img.alt}
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                </Link>
              ))}
            </div>
            <Link
              to="/gallery"
              className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#F28C28] hover:text-white transition-colors"
            >
              <span>{t('navigation:footer.viewGallery')}</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="pt-6 border-t border-white/15 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-white/75">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <p>
              © {year} Youth Ever Taskforce Foundation. {t('navigation:footer.rightsReserved')}
            </p>
            <Link to="/privacy-policy" className="hover:text-white">
              {t('navigation:footer.privacyPolicy')}
            </Link>
            <Link to="/terms-of-use" className="hover:text-white">
              {t('navigation:footer.termsOfUse')}
            </Link>
            <Link to="/data-protection" className="hover:text-white">
              {t('navigation:footer.dataProtection')}
            </Link>
          </div>
          <p className="font-display italic text-sm text-white/90">{t('common:tagline')}</p>
        </div>
      </div>
    </footer>
  );
}
