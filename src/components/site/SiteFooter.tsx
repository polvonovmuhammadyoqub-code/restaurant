import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { restaurant } from '../../config/restaurant';
import { aboutSectionHash } from '../about/AboutSection';
import { ContactSection, hasContactSection } from '../contact/ContactSection';
import './site-footer.css';

const footerLinks = [
  { to: '/menu', label: 'Menyu' },
  { to: '/reservation', label: 'Stol band qilish' },
  { to: '/delivery', label: 'Yetkazib berish' },
  { to: `/${aboutSectionHash}`, label: 'Restoran haqida' },
];

export function SiteFooter() {
  return (
    <footer className="site-footer" id="boglanish" tabIndex={-1}>
      <div className="site-footer-inner" data-has-contact={hasContactSection}>
        <div className="footer-signature">
          <Link className="footer-wordmark" to="/" aria-label={`${restaurant.restaurantName} · Bosh sahifaga qaytish`}>
            {restaurant.restaurantName}
          </Link>
          <p>{restaurant.description}</p>
        </div>

        <nav className="footer-nav" aria-label="Pastki navigatsiya">
          <p className="footer-label">Sahifalar</p>
          {footerLinks.map(({ to, label }) => (
            <Link className="footer-link" key={to} to={to}>
              {label} <ArrowUpRight size={14} aria-hidden="true" />
            </Link>
          ))}
        </nav>

        <ContactSection />
      </div>
    </footer>
  );
}
