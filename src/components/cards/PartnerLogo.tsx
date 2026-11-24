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
    <div className="rounded-2xl border border-[#D8E2DC] bg-[#F7F8F4] p-7 flex flex-col justify-between transition-colors hover:border-[#174B3A]">
      <div>
        <div className="flex items-center justify-between gap-3 mb-5">
          {partner.logoUrl && !logoFailed ? (
            <img
              src={partner.logoUrl}
              alt={`${partner.name} logo`}
              loading="lazy"
              decoding="async"
              onError={() => setLogoFailed(true)}
              className="h-12 w-12 rounded-xl object-contain border border-[#D8E2DC] bg-white p-1.5"
            />
          ) : (
            <div
              className={`h-12 w-12 rounded-xl flex items-center justify-center shrink-0 ${
                isVerified
                  ? 'bg-[#174B3A] text-white'
                  : 'bg-[#F28C28] text-[#222C29]'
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
            <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#174B3A]">
              {t('verifiedBadge')}
            </span>
          )}
        </div>
        <h3 className="font-display text-lg font-extrabold text-[#222C29] mb-1">
          {partner.name}
        </h3>
        <p className="text-xs font-bold uppercase tracking-[0.1em] text-[#D97716] mb-3">
          {getLocalizedText(partner.sector, lang)}
        </p>
        <p className="text-sm text-[#4D5B56] leading-relaxed">
          {getLocalizedText(partner.description, lang)}
        </p>
      </div>

      {partner.websiteUrl && (
        <div className="mt-5 pt-4 border-t border-[#D8E2DC]">
          <a
            href={partner.websiteUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#174B3A] hover:text-[#D97716] transition-colors"
          >
            <span>{t('learnMore')}</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      )}
    </div>
  );
}

