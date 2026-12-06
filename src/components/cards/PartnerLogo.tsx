import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ExternalLink, Handshake, ShieldCheck } from 'lucide-react';
import { getLocalizedText } from '@/src/utils/cmsHelpers';
import type { Language, Partner } from '@/src/types/foundation';

export function PartnerLogo({ partner }: { partner: Partner }) {
  const { i18n, t } = useTranslation('common');
  const lang = (i18n.language === 'rw' ? 'rw' : 'en') as Language;
  const isVerified = partner.verifiedStatus === 'verified';
  const [logoFailed, setLogoFailed] = useState(false);

  return (
    <div className="flex flex-col justify-between rounded-2xl border border-[#E6EDE8] bg-white p-5 text-center transition-all duration-200 hover:-translate-y-1 hover:border-[#174B3A] hover:shadow-lg">
      <div>
        <div className="mb-4 flex min-h-16 items-center justify-center">
          {partner.logoUrl && !logoFailed ? (
            <img
              src={partner.logoUrl}
              alt={`${partner.name} logo`}
              loading="lazy"
              decoding="async"
              onError={() => setLogoFailed(true)}
              className="h-16 w-16 rounded-xl border border-[#E6EDE8] bg-white object-contain p-1.5"
            />
          ) : (
            <div
              className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-xl ${
                isVerified ? 'bg-[#174B3A] text-[#3DDC84]' : 'bg-[#3DDC84] text-[#0B100D]'
              }`}
            >
              {isVerified ? (
                <ShieldCheck className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Handshake className="h-5 w-5" aria-hidden="true" />
              )}
            </div>
          )}
          {isVerified && (
            <span className="rounded-full bg-[#E8F6ED] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.1em] text-[#15803D]">
              {t('verifiedBadge')}
            </span>
          )}
        </div>
        <h3 className="mb-1 font-display text-lg font-semibold text-[#0B100D]">{partner.name}</h3>
        <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.1em] text-[#15803D]">
          {getLocalizedText(partner.sector, lang)}
        </p>
        <p className="text-sm leading-relaxed text-[#4B5A52]">
          {getLocalizedText(partner.description, lang)}
        </p>
      </div>

      {partner.websiteUrl && (
        <div className="mt-5 border-t border-[#EFF4F0] pt-4">
          <a
            href={partner.websiteUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-[#174B3A] transition-colors hover:text-[#15803D]"
          >
            <span>{t('learnMore')}</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      )}
    </div>
  );
}
