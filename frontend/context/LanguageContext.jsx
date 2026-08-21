'use client';

import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { translations } from '@/lib/i18n';

const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState('en');

  useEffect(() => {
    setLang(window.localStorage.getItem('phe_lang') || 'en');
  }, []);

  useEffect(() => {
    window.localStorage.setItem('phe_lang', lang);
    document.documentElement.lang = lang;
  }, [lang]);

  const value = useMemo(
    () => ({
      lang,
      setLang,
      t: (key, vars) => {
        const parts = key.split('.');
        let node = translations[lang];
        for (const p of parts) node = node?.[p];
        let text = typeof node === 'string' ? node : key;
        if (vars) Object.entries(vars).forEach(([k, v]) => { text = text.replace(`{${k}}`, v); });
        return text;
      },
    }),
    [lang]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  return useContext(LanguageContext);
}
