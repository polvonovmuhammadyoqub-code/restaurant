import { useLanguage } from '../../i18n/LanguageContext';
import { Phone } from 'lucide-react';
import { restaurantPhoneDisplay, restaurantPhoneHref } from '../../config/restaurant';

export function ReservationCall() {
  const { t } = useLanguage();
  if (!restaurantPhoneHref) return null;

  return (
    <div className="reserve-call">
      <div>
        <strong>{t('Telefon orqali band qilish')}</strong>
        <p>{restaurantPhoneDisplay}</p>
      </div>
      <a
        className="button"
        href={restaurantPhoneHref}
        aria-label={`${t('Qo‘ng‘iroq qilish')} ${restaurantPhoneDisplay}`}
      >
        <Phone size={16} aria-hidden="true" /> {t('Qo‘ng‘iroq qilish')}
      </a>
    </div>
  );
}
