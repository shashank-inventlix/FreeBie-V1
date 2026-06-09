import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from './en.json';
import hi from './hi.json';
import storage from '../utils/storage';
import { STORAGE_KEYS } from '../constants/storage';

const resources = {
  en: { translation: en },
  hi: { translation: hi },
};

// Initialize i18n instance
i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: 'en', // Default language
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false, // React already escapes string values
    },
  });

// Asynchronously load user-persisted language configuration from storage
storage.get<string>(STORAGE_KEYS.LANGUAGE).then((lang) => {
  if (lang === 'en' || lang === 'hi') {
    i18n.changeLanguage(lang);
  }
});

export default i18n;
