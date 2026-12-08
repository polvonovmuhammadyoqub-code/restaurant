import { createContext, useContext } from 'react';
import { locales, type Language } from './language';
import { messages } from './messages';

export const LanguageContext = createContext<{ language: Language; setLanguage: (language: Language) => void }>({
  language: 'uz', setLanguage: () => undefined,
});

export function useLanguage() {
  const { language, setLanguage } = useContext(LanguageContext);
  return {
    language, locale: locales[language], setLanguage,
    t: (message: string) => language === 'uz' ? message : messages[message]?.[language === 'ru' ? 0 : 1] ?? message,
  };
}
