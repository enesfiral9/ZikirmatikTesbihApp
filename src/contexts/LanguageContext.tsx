import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { Language, translations } from '../constants/translations';
import * as repo from '../database/zikirRepository';

interface LanguageContextValue {
  language: Language;
  t: typeof translations['tr'];
  setLanguage: (lang: Language) => void;
}

const LanguageContext = createContext<LanguageContextValue>({
  language: 'tr',
  t: translations['tr'],
  setLanguage: () => {},
});

export const LanguageProvider = ({ children }: { children: ReactNode }) => {
  const [language, setLanguageState] = useState<Language>('tr');

  // Uygulama başlangıcında DB'den dil ayarını oku
  useEffect(() => {
    repo.getSetting('app_language').then((val) => {
      if (val === 'tr' || val === 'en') {
        setLanguageState(val);
      }
    });
  }, []);

  const setLanguage = useCallback((lang: Language) => {
    setLanguageState(lang);
    repo.setSetting('app_language', lang);
  }, []);

  return (
    <LanguageContext.Provider value={{ language, t: translations[language], setLanguage }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => useContext(LanguageContext);
