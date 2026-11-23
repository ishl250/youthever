import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowRight, X } from 'lucide-react';
import { getLocalizedText } from '@/src/utils/cmsHelpers';
import type { Language, SiteSettings } from '@/src/types/foundation';

interface AnnouncementBarProps {
  announcement?: SiteSettings['announcement'];
}

export function AnnouncementBar({ announcement }: AnnouncementBarProps) {
  const { i18n, t } = useTranslation('common');
  const [dismissed, setDismissed] = useState(false);
  const lang = (i18n.language === 'rw' ? 'rw' : 'en') as Language;

  if (dismissed || !announcement?.active) return null;

  const text = getLocalizedText(announcement.text, lang);
  const ctaLabel = getLocalizedText(announcement.ctaLabel, lang);

  return (
    <div className="bg-[#174B3A] text-white border-b border-[#103529]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-2 flex items-center justify-between gap-4 text-xs sm:text-sm">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 min-w-0">
          <p className="text-white/95 font-medium truncate sm:whitespace-normal">{text}</p>
          {ctaLabel && (
            <Link
              to={announcement.ctaLink || '/get-involved'}
              className="inline-flex items-center gap-1 font-semibold text-[#F28C28] hover:underline whitespace-nowrap shrink-0"
            >
              <span>{ctaLabel}</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          )}
        </div>
        <button
          type="button"
          onClick={() => setDismissed(true)}
          aria-label={t('close')}
          className="p-1 rounded text-white/80 hover:text-white hover:bg-white/10 shrink-0 cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
