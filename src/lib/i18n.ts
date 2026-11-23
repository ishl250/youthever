import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import enCommon from '../locales/en/common.json';
import enNavigation from '../locales/en/navigation.json';
import enHome from '../locales/en/home.json';
import enAbout from '../locales/en/about.json';
import enPrograms from '../locales/en/programs.json';
import enImpact from '../locales/en/impact.json';
import enOpportunities from '../locales/en/opportunities.json';
import enNews from '../locales/en/news.json';
import enContact from '../locales/en/contact.json';
import enForms from '../locales/en/forms.json';
import enDashboard from '../locales/en/dashboard.json';

import rwCommon from '../locales/rw/common.json';
import rwNavigation from '../locales/rw/navigation.json';
import rwHome from '../locales/rw/home.json';
import rwAbout from '../locales/rw/about.json';
import rwPrograms from '../locales/rw/programs.json';
import rwImpact from '../locales/rw/impact.json';
import rwOpportunities from '../locales/rw/opportunities.json';
import rwNews from '../locales/rw/news.json';
import rwContact from '../locales/rw/contact.json';
import rwForms from '../locales/rw/forms.json';
import rwDashboard from '../locales/rw/dashboard.json';

export const LANGUAGE_STORAGE_KEY = 'yetf_lang';

function getInitialLanguage(): 'en' | 'rw' {
  if (typeof window === 'undefined') return 'en';
  try {
    const saved = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (saved === 'rw' || saved === 'en') {
      return saved;
    }
  } catch {
    // ignore storage errors
  }
  return 'en';
}

const initialLanguage = getInitialLanguage();

void i18n.use(initReactI18next).init({
  resources: {
    en: {
      common: enCommon,
      navigation: enNavigation,
      home: enHome,
      about: enAbout,
      programs: enPrograms,
      impact: enImpact,
      opportunities: enOpportunities,
      news: enNews,
      contact: enContact,
      forms: enForms,
      dashboard: enDashboard,
    },
    rw: {
      common: rwCommon,
      navigation: rwNavigation,
      home: rwHome,
      about: rwAbout,
      programs: rwPrograms,
      impact: rwImpact,
      opportunities: rwOpportunities,
      news: rwNews,
      contact: rwContact,
      forms: rwForms,
      dashboard: rwDashboard,
    },
  },
  lng: initialLanguage,
  fallbackLng: 'en',
  defaultNS: 'common',
  ns: [
    'common',
    'navigation',
    'home',
    'about',
    'programs',
    'impact',
    'opportunities',
    'news',
    'contact',
    'forms',
    'dashboard',
  ],
  interpolation: {
    escapeValue: false,
  },
});

if (typeof document !== 'undefined') {
  document.documentElement.lang = initialLanguage;
}

i18n.on('languageChanged', (lng) => {
  const normalized = lng === 'rw' ? 'rw' : 'en';
  if (typeof document !== 'undefined') {
    document.documentElement.lang = normalized;
  }
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(LANGUAGE_STORAGE_KEY, normalized);
    } catch {
      // ignore storage errors
    }
  }
});

export default i18n;
