import { ArrowUpRight, Clock3, MapPin } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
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

export function ContactSection() {
  const reducedMotion = useReducedMotion();
  const mapUrl = getMapUrl();

  return (
    <motion.section
      className="contact-section"
      id="boglanish"
      tabIndex={-1}
      aria-labelledby="contact-heading"
      initial={reducedMotion ? false : { opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -30px 0px' }}
      transition={{ duration: reducedMotion ? 0 : 0.65, ease: [0.22, 1, 0.36, 1] }}
    >
      <div>
        <h2 id="contact-heading">Bog‘lanish</h2>
        {hasContactActions ? <ContactActions /> : <p>Aloqa ma’lumotlari hozircha mavjud emas.</p>}
      </div>
      <div className="location-card">
        <div className="location-details">
          <MapPin size={20} strokeWidth={1.5} aria-hidden="true" />
          <div>
            <h3>Manzil</h3>
            {restaurant.address && <p>{restaurant.address}</p>}
            {!restaurant.address && !mapUrl && <p>Manzil hozircha ko‘rsatilmagan.</p>}
          </div>
        </div>
        {restaurant.workingHours && (
          <div className="location-details">
            <Clock3 size={20} strokeWidth={1.5} aria-hidden="true" />
            <div>
              <h3>Ish vaqti</h3>
              <p>{restaurant.workingHours}</p>
            </div>
          </div>
        )}
        {mapUrl && (
          <a className="button" href={mapUrl}>
            Xaritada ko‘rish <ArrowUpRight size={16} aria-hidden="true" />
          </a>
        )}
      </div>
    </motion.section>
  );
}
