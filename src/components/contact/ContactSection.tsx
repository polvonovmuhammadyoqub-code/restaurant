import { useLanguage } from '../../i18n/LanguageContext';
import { ArrowUpRight } from 'lucide-react';
import { restaurant } from '../../config/restaurant';
import { ContactActions, hasContactActions } from './ContactActions';

function getMapUrl() {
  if (restaurant.mapUrl) return restaurant.mapUrl;

  const coordinates = restaurant.coordinates;
  if (!coordinates) return null;

  const { lat, lng } = coordinates;
  if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) {
    return null;
  }

  const params = new URLSearchParams({ api: '1', query: `${lat},${lng}` });
  return `https://www.google.com/maps/search/?${params}`;
}

const mapUrl = getMapUrl();

export const hasContactSection = Boolean(hasContactActions || restaurant.address || restaurant.workingHours || mapUrl);

export function ContactSection() {
  const { t } = useLanguage();
  if (!hasContactSection) return null;

  return (
    <section className="footer-contact" aria-labelledby="footer-contact-title">
      <h2 className="footer-label" id="footer-contact-title">{t("Bog‘lanish")}</h2>
      <ContactActions />
      {restaurant.address && <p className="footer-detail">{restaurant.address}</p>}
      {restaurant.workingHours && <p className="footer-detail">{restaurant.workingHours}</p>}
      {mapUrl && (
        <a className="footer-link footer-map-link" href={mapUrl}>{t("Xaritada ko‘rish")} <ArrowUpRight size={14} aria-hidden="true" />
        </a>
      )}
    </section>
  );
}
