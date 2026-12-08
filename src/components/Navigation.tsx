import { useSyncExternalStore } from 'react';
import { CalendarDays, House, ShoppingBag, Utensils } from 'lucide-react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useLanguage } from '../i18n/LanguageContext';
import { LanguageSelect } from './LanguageSelect';
import { restaurant } from '../config/restaurant';
import { useCart } from '../features/cart/CartContext';
import { CartCountBadge } from '../features/cart/CartCountBadge';
import { aboutSectionHash } from './about/AboutSection';
import { hasContactSection } from './contact/ContactSection';

const desktop = [
  ['/menu', 'Menyu'],
  ['/reservation', 'Stol band qilish'],
  ['/delivery', 'Yetkazib berish'],
];

const mobile = [
  { to: '/', label: 'Bosh sahifa', Icon: House },
  { to: '/menu', label: 'Menyu', Icon: Utensils },
  { to: '/reservation', label: 'Band qilish', Icon: CalendarDays },
];

export function Brand() {
  return <span className="brand">{restaurant.restaurantName}<small>{restaurant.subtitle}</small></span>;
}

function subscribeToScroll(notify: () => void) {
  window.addEventListener('scroll', notify, { passive: true });
  return () => window.removeEventListener('scroll', notify);
}

function isScrolled() {
  return window.scrollY > 18;
}

export function Navigation() {
  const { t, locale } = useLanguage();
  const { itemCount } = useCart();
  const { pathname, hash } = useLocation();
  const scrolled = useSyncExternalStore(subscribeToScroll, isScrolled);
  const overlay = pathname === '/' && !hash && !scrolled;
  const cartLabel = itemCount ? `${t('Savat')}: ${new Intl.NumberFormat(locale).format(itemCount)}` : t('Savat');
  return (
    <>
      <header className="header" data-overlay={overlay}>
        <div className="header-inner">
          <Link className="brand-link" to="/" aria-label={`${restaurant.restaurantName} · ${t('Bosh sahifa')}`}><Brand /></Link>
          <nav className="desktop-nav" aria-label={t('Asosiy navigatsiya')}>
            {desktop.map(([to, label]) => <NavLink key={to} to={to}>{t(label)}</NavLink>)}
            <Link to={`/${aboutSectionHash}`} aria-current={pathname === '/' && hash === aboutSectionHash ? 'location' : undefined}>{t('Restoran haqida')}</Link>
            {hasContactSection && (
              <Link to="/#boglanish" aria-current={pathname === '/' && hash === '#boglanish' ? 'location' : undefined}>{t('Bog‘lanish')}</Link>
            )}
            <NavLink className="cart-link" to="/cart" aria-label={cartLabel}>
              <ShoppingBag size={19} strokeWidth={1.5} aria-hidden="true" />
              <span>{t('Savat')}</span>
              <CartCountBadge itemCount={itemCount} />
            </NavLink>
          </nav>
          <LanguageSelect />
        </div>
      </header>
      <nav className="mobile-nav" aria-label={t('Mobil navigatsiya')}>
        {mobile.map(({ to, label, Icon }) => (
          <NavLink key={to} to={to} end><Icon size={19} strokeWidth={1.5} aria-hidden="true" />{t(label)}</NavLink>
        ))}
        <NavLink to="/cart" end aria-label={cartLabel}>
          <span className="cart-nav-icon" aria-hidden="true">
            <ShoppingBag size={19} strokeWidth={1.5} />
            <CartCountBadge itemCount={itemCount} />
          </span>
          {t('Savat')}
        </NavLink>
      </nav>
      <span className="cart-count-status" role="status">{cartLabel}</span>
    </>
  );
}
