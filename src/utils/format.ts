import type { Language } from '../types/foundation';

const RW_MONTHS = [
  'Mutarama',
  'Gashyantare',
  'Werurwe',
  'Mata',
  'Gicurasi',
  'Kamena',
  'Nyakanga',
  'Kanama',
  'Nzeri',
  'Ukwakira',
  'Ugushyingo',
  'Ukuboza',
];

const EN_MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

export function formatLocalizedDate(isoDate: string, language: Language): string {
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) {
    return isoDate;
  }

  const day = parsed.getUTCDate();
  const monthIdx = parsed.getUTCMonth();
  const year = parsed.getUTCFullYear();

  if (language === 'rw') {
    return `${day} ${RW_MONTHS[monthIdx]} ${year}`;
  }
  return `${EN_MONTHS[monthIdx]} ${day}, ${year}`;
}

export function formatNumber(value: number, language: Language): string {
  const locale = language === 'rw' ? 'rw-RW' : 'en-US';
  try {
    return new Intl.NumberFormat(locale).format(value);
  } catch {
    return String(value);
  }
}
