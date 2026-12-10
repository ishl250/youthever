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
    <div className="bg-[#174B3A] px-3 py-2 text-[#0B100D] sm:px-4">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 rounded-full bg-white px-4 py-2.5 text-xs shadow-[0_8px_24px_rgba(11,16,13,0.16)] sm:px-5 sm:text-sm">
        <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1">
          <p className="truncate font-medium text-[#0B100D] sm:whitespace-normal">{text}</p>
          {ctaLabel && (
            <Link
              to={announcement.ctaLink || '/get-involved'}
              className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap font-semibold text-[#15803D] hover:text-[#174B3A] hover:underline"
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
          className="shrink-0 cursor-pointer rounded-full p-1 text-[#4B5A52] transition-colors hover:bg-[#F1F6F2] hover:text-[#174B3A]"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
