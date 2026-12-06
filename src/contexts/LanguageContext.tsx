import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { Language, translations } from '../constants/translations';
import * as repo from '../database/zikirRepository';
import { useSQLiteContext } from 'expo-sqlite';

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
  const db = useSQLiteContext();
  const [language, setLanguageState] = useState<Language>('tr');

  useEffect(() => {
    repo.getSetting(db, 'app_language').then((val) => {
      if (val === 'tr' || val === 'en') {
        setLanguageState(val);
      }
    });
  }, [db]);

  const setLanguage = useCallback((lang: Language) => {
    setLanguageState(lang);
    repo.setSetting(db, 'app_language', lang);
  }, [db]);

  return (
    <LanguageContext.Provider value={{ language, t: translations[language], setLanguage }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => useContext(LanguageContext);
