import { locales, type Language } from '../i18n/language.ts';

export function formatPrice(price: number, currency: string | null, language: Language = 'uz') {
  const suffix = currency === 'UZS' ? ({ uz: 'so‘m', ru: 'сум', en: 'UZS' })[language] : currency;
  const amount = new Intl.NumberFormat(locales[language]).formatToParts(price)
    .map(({ type, value }) => type === 'group' ? '\u00a0' : value)
    .join('');
  return suffix ? `${amount} ${suffix}` : amount;
}
