import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { ArrowLeft, CalendarDays, CheckCircle2, ExternalLink, MapPin, Share2 } from 'lucide-react';
import { PageHero } from '@/src/components/sections/PageHero';
import { Button } from '@/src/components/ui/button';
import { ResponsiveImage } from '@/src/components/ui/ResponsiveImage';
import { useAuth } from '@/src/app/authContext';
import { usePublicBootstrap } from '@/src/hooks/useFoundationData';
import { useDocumentMeta } from '@/src/hooks/useDocumentMeta';
import { memberApi } from '@/src/services/api';
import { getLocalizedText } from '@/src/utils/cmsHelpers';
import { formatLocalizedDate } from '@/src/utils/format';
import type { Language } from '@/src/types/foundation';

export function OpportunityDetailPage() {
  const { slug } = useParams();
  const { t, i18n } = useTranslation(['opportunities', 'navigation', 'common', 'forms']);
  const lang = (i18n.language === 'rw' ? 'rw' : 'en') as Language;
  const { data } = usePublicBootstrap();
  const { memberToken, memberProfile, setMemberSession } = useAuth();
  const [applying, setApplying] = useState(false);

  const opp = (data?.opportunities || []).find((o) => o.slug === slug);
  const title = opp ? getLocalizedText(opp.title, lang) : t('navigation:opportunities');
  const summary = opp ? getLocalizedText(opp.summary, lang) : '';

  useDocumentMeta({
    title,
    description: summary,
    imageUrl: opp?.imageUrl,
    imageAlt: title,
  });

  if (!opp) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <p className="text-base text-[#4B5A52] mb-6">{t('common:noResults')}</p>
        <Button asChild variant="outline">
          <Link to="/opportunities">{t('opportunities:backToList')}</Link>
        </Button>
      </div>
    );
  }

  const requirements = opp.requirements?.[lang]?.length
    ? opp.requirements[lang]
    : opp.requirements?.en || [];

  const alreadyApplied = Boolean(memberProfile?.appliedOpportunityIds.includes(opp.id));

  const handleShare = async () => {
    const shareUrl = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title, text: summary, url: shareUrl });
        return;
      } catch {
        // Fall back to copying the link when the native share sheet is dismissed.
      }
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      toast.success(t('common:linkCopied'));
    } catch {
      toast.info(shareUrl);
    }
  };

  const handleMemberApply = async () => {
    if (!memberToken) return;
    setApplying(true);
    try {
      const res = await memberApi.applyOpportunity(memberToken, opp.id);
      setMemberSession(memberToken, res.member);
      toast.success(t('forms:success.opportunityApplied'));
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t('common:errorLoading'));
    } finally {
      setApplying(false);
    }
  };

  return (
    <div>
      <PageHero
        kicker={t(`opportunities:categories.${opp.category}`)}
        title={title}
        subtitle={summary}
        breadcrumbs={[
          { label: t('navigation:opportunities'), to: '/opportunities' },
          { label: title },
        ]}
      />

      <section className="py-12 lg:py-16 bg-[#F6F8F5]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-8 space-y-6">
            {opp.imageUrl && (
              <div className="aspect-[16/9] overflow-hidden rounded-lg border border-[#DDE7E0] bg-[#E3EFE7]">
                <ResponsiveImage
                  src={opp.imageUrl}
                  alt={title}
                  fallbackTitle={title}
                  className="h-full w-full object-cover"
                />
              </div>
            )}

            <div className="rounded-lg border border-[#DDE7E0] bg-white p-7 space-y-6">
              <p className="text-base text-[#0B100D] leading-relaxed whitespace-pre-line">
                {getLocalizedText(opp.description, lang)}
              </p>

              <div className="pt-5 border-t border-[#EFF4F0]">
                <h2 className="font-display text-lg font-bold text-[#0B100D] mb-4">
                  {t('opportunities:requirementsLabel')}
                </h2>
                <ul className="space-y-2.5">
                  {requirements.map((req, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-sm text-[#4B5A52]">
                      <CheckCircle2 className="h-4 w-4 text-[#174B3A] shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{req}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <Link
              to="/opportunities"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#174B3A] hover:underline"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>{t('opportunities:backToList')}</span>
            </Link>
          </div>

          <aside className="lg:col-span-4">
            <div className="rounded-lg border border-[#DDE7E0] bg-white p-6 space-y-5">
              <Button type="button" variant="outline" size="sm" className="w-full" onClick={handleShare}>
                <Share2 className="h-4 w-4" aria-hidden="true" />
                <span>{t('common:share')}</span>
              </Button>

              <div className="space-y-3 text-sm">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#4B5A52]">
                    {t('opportunities:organizationLabel')}
                  </p>
                  <p className="font-semibold text-[#0B100D] mt-0.5">{opp.organization}</p>
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#4B5A52]">
                    {t('opportunities:locationLabel')}
                  </p>
                  <p className="text-[#0B100D] mt-0.5 inline-flex items-center gap-1.5">
                    <MapPin className="h-4 w-4 text-[#174B3A]" aria-hidden="true" />
                    <span>{opp.location}</span>
                  </p>
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#4B5A52]">
                    {t('opportunities:deadlineLabel')}
                  </p>
                  <p className="text-[#0B100D] mt-0.5 inline-flex items-center gap-1.5 tabular-nums">
                    <CalendarDays className="h-4 w-4 text-[#16A34A]" aria-hidden="true" />
                    <span>{formatLocalizedDate(opp.deadline, lang)}</span>
                  </p>
                </div>
              </div>

              {opp.status === 'open' && (
                <div className="pt-4 border-t border-[#EFF4F0] space-y-3">
                  {opp.internalApply && (
                    memberToken ? (
                      <Button
                        size="lg"
                        className="w-full"
                        disabled={alreadyApplied || applying}
                        onClick={handleMemberApply}
                      >
                        {alreadyApplied
                          ? t('opportunities:alreadyApplied')
                          : t('opportunities:applyInternal')}
                      </Button>
                    ) : (
                      <div className="space-y-2">
                        <Button asChild size="lg" className="w-full">
                          <Link to="/member">{t('opportunities:applyInternal')}</Link>
                        </Button>
                        <p className="text-xs text-[#4B5A52]">{t('opportunities:loginToApply')}</p>
                      </div>
                    )
                  )}

                  {opp.applicationUrl && (
                    <Button asChild variant="outline" size="lg" className="w-full">
                      <a href={opp.applicationUrl} target="_blank" rel="noopener noreferrer">
                        <span>{t('opportunities:applyExternal')}</span>
                        <ExternalLink className="h-4 w-4" aria-hidden="true" />
                      </a>
                    </Button>
                  )}
                </div>
              )}
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
