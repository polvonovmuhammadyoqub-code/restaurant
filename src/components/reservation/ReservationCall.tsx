import { Phone } from 'lucide-react';
import { restaurantPhoneDisplay, restaurantPhoneHref } from '../../config/restaurant';

export function ReservationCall() {
  if (!restaurantPhoneHref) return null;

  return (
    <div className="reserve-call">
      <div>
        <strong>Telefon orqali band qilish</strong>
        <p>{restaurantPhoneDisplay}</p>
      </div>
      <a
        className="button"
        href={restaurantPhoneHref}
        aria-label={`Qo‘ng‘iroq qilish ${restaurantPhoneDisplay}`}
      >
        <Phone size={16} aria-hidden="true" /> Qo‘ng‘iroq qilish
      </a>
    </div>
  );
}
