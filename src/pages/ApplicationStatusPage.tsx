import { useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, Loader2, MessageSquare } from 'lucide-react';
import { Button } from '@/src/components/ui/button';
import { Input } from '@/src/components/ui/input';
import { Label } from '@/src/components/ui/label';
import { ApplicantChatPanel } from '@/src/components/chat/ApplicationChat';
import { useDocumentMeta } from '@/src/hooks/useDocumentMeta';
import { publicApi } from '@/src/services/api';
import type { ApplicationChatSummary } from '@/src/types/foundation';

export function ApplicationStatusPage() {
  const { t } = useTranslation(['forms', 'navigation', 'common']);
  const [searchParams] = useSearchParams();
  const [reference, setReference] = useState(searchParams.get('id') || '');
  const [email, setEmail] = useState('');
  const [token, setToken] = useState('');
  const [application, setApplication] = useState<ApplicationChatSummary | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useDocumentMeta({
    title: t('forms:applicationStatus.title'),
    description: t('forms:applicationStatus.subtitle'),
  });

  const openConversation = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    setError('');
    try {
      const result = await publicApi.accessApplicationChat({
        id: reference.trim(),
        email: email.trim(),
      });
      setToken(result.applicantToken);
      setApplication(result.application);
    } catch {
      setError(t('forms:applicationStatus.error'));
    } finally {
      setSubmitting(false);
    }
  };

  const reset = () => {
    setToken('');
    setApplication(null);
    setEmail('');
    setError('');
  };

  return (
    <div>
      <section className="bg-[#174B3A] py-12 text-white sm:py-16">
        <div className="page-shell-narrow px-4 sm:px-6">
          <Link
            to="/get-involved"
            className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-[#86EFAC] hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            {t('navigation:getInvolved')}
          </Link>
          <p className="mt-5 text-xs font-bold uppercase tracking-[0.16em] text-[#3DDC84]">
            {t('forms:applicationStatus.kicker')}
          </p>
          <h1 className="mt-3 font-display text-3xl font-extrabold leading-tight sm:text-4xl">
            {t('forms:applicationStatus.title')}
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-white/85 sm:text-base">
            {t('forms:applicationStatus.subtitle')}
          </p>
        </div>
      </section>

      <section className="page-section bg-[#F6F8F5]">
        <div className="page-shell-narrow max-w-3xl px-4 sm:px-6">
          {application && token ? (
            <div className="space-y-5">
              <div className="rounded-[24px] border border-[#DDE7E0] bg-white p-5 shadow-[0_24px_70px_-58px_rgba(23,75,58,0.65)] sm:p-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0">
                    <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-[#15803D]">
                      <MessageSquare className="h-4 w-4" aria-hidden="true" />
                      {t('forms:applicationStatus.summaryTitle', { id: application.id })}
                    </p>
                    <h2 className="mt-2 break-words font-display text-xl font-extrabold text-[#174B3A]">
                      {t('forms:applicationStatus.summaryDescription', {
                        name: application.fullName,
                        track: t(`forms:options.tracks.${application.track}`),
                      })}
                    </h2>
                    <p className="mt-1 text-sm text-[#4B5A52]">
                      {t('forms:applicationStatus.statusLabel')}:{' '}
                      <strong className="text-[#174B3A]">
                        {t(`forms:applicationStatus.statuses.${application.status}`)}
                      </strong>
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    className="w-full rounded-xl sm:w-auto sm:shrink-0"
                    onClick={reset}
                  >
                    {t('forms:applicationStatus.back')}
                  </Button>
                </div>
                <p className="mt-4 text-xs leading-6 text-[#64736B]">
                  {t('forms:applicationStatus.help')}
                </p>
              </div>

              <ApplicantChatPanel
                applicationId={application.id}
                applicantToken={token}
                applicantName={application.fullName}
              />
            </div>
          ) : (
            <form
              onSubmit={openConversation}
              className="space-y-5 rounded-[24px] border border-[#DDE7E0] bg-white p-5 shadow-[0_24px_70px_-58px_rgba(23,75,58,0.65)] sm:p-7"
            >
              <div className="space-y-1.5">
                <Label htmlFor="application-reference">
                  {t('forms:applicationStatus.reference')}
                </Label>
                <Input
                  id="application-reference"
                  value={reference}
                  onChange={(event) => setReference(event.target.value)}
                  placeholder={t('forms:applicationStatus.referencePlaceholder')}
                  required
                  autoComplete="off"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="application-email">{t('forms:applicationStatus.email')}</Label>
                <Input
                  id="application-email"
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder={t('forms:placeholders.email')}
                  required
                  autoComplete="email"
                />
              </div>
              {error && (
                <p role="alert" className="text-sm font-medium text-red-700">
                  {error}
                </p>
              )}
              <Button type="submit" disabled={submitting} className="w-full rounded-xl sm:w-auto">
                {submitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <MessageSquare className="h-4 w-4" aria-hidden="true" />
                )}
                <span>
                  {submitting
                    ? t('forms:applicationStatus.opening')
                    : t('forms:applicationStatus.open')}
                </span>
              </Button>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}
