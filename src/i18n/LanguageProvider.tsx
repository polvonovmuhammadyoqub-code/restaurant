import { useEffect, useState, type ReactNode } from 'react';
import { LanguageContext } from './LanguageContext';
import type { Language } from './language';

const preference = 'tavreno-language';

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem(preference);
      if (saved === 'ru' || saved === 'en') return saved;
    } catch { /* Use the default when browser storage is blocked. */ }
    return 'uz';
  });

  useEffect(() => {
    document.documentElement.lang = language === 'uz' ? 'uz-Latn' : language;
    try { localStorage.setItem(preference, language); } catch { /* Preference still applies for this visit. */ }
  }, [language]);

  return <LanguageContext.Provider value={{ language, setLanguage }}>{children}</LanguageContext.Provider>;
}
