import { Globe2 } from 'lucide-react';
import { useLanguage } from '../i18n/LanguageContext';
import type { Language } from '../i18n/language';

export function LanguageSelect() {
  const { language, setLanguage, t } = useLanguage();
  return <label className="language-select">
    <Globe2 size={16} aria-hidden="true" />
    <span aria-hidden="true">{language.toUpperCase()}</span>
    <select aria-label={t('Til')} value={language} onChange={(event) => setLanguage(event.target.value as Language)}>
      <option value="uz" lang="uz-Latn">O‘zbekcha</option>
      <option value="ru" lang="ru">Русский</option>
      <option value="en" lang="en">English</option>
    </select>
  </label>;
}
