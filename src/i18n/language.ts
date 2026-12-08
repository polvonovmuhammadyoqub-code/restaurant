export type Language = 'uz' | 'ru' | 'en';

export const locales: Record<Language, string> = { uz: 'uz-Latn-UZ', ru: 'ru-RU', en: 'en-GB' };

const uzMonths = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'];

export function formatReservationDate(value: string, language: Language) {
  const date = new Date(`${value}T12:00:00`);
  if (language === 'uz') return `${date.getDate()}-${uzMonths[date.getMonth()]} ${date.getFullYear()}`;
  return new Intl.DateTimeFormat(locales[language], { dateStyle: 'long' }).format(date);
}
