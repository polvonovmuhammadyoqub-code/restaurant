import { useSyncExternalStore } from 'react';
import { CalendarDays, House, ShoppingBag, Utensils } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { restaurant } from '../config/restaurant';
import { useCart } from '../features/cart/CartContext';
import { hasContactSection } from './contact/ContactSection';
import '../features/cart/cartBadge.css';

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

function CartIcon({ itemCount }: { itemCount: number }) {
  const reducedMotion = useReducedMotion();
  return (
    <span className="cart-nav-icon" aria-hidden="true">
      <ShoppingBag size={19} strokeWidth={1.5} />
      {itemCount > 0 && (
        <motion.span
          key={itemCount}
          className="cart-count-badge"
          initial={reducedMotion ? false : { scale: 0.8 }}
          animate={{ scale: 1 }}
          transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
        >
          {itemCount > 99 ? '99+' : itemCount}
        </motion.span>
      )}
    </span>
  );
}

function subscribeToScroll(notify: () => void) {
  window.addEventListener('scroll', notify, { passive: true });
  return () => window.removeEventListener('scroll', notify);
}

function isScrolled() {
  return window.scrollY > 18;
}

export function Navigation() {
  const { itemCount } = useCart();
  const { pathname, hash } = useLocation();
  const scrolled = useSyncExternalStore(subscribeToScroll, isScrolled);
  const overlay = pathname === '/' && !hash && !scrolled;
  const cartLabel = itemCount ? `Savat, ${itemCount} ta taom` : 'Savat';
  return (
    <>
      <header className="header" data-overlay={overlay}>
        <div className="header-inner">
          <Link className="brand-link" to="/" aria-label={`${restaurant.restaurantName} bosh sahifasi`}><Brand /></Link>
          <nav className="desktop-nav" aria-label="Asosiy navigatsiya">
            {desktop.map(([to, label]) => <NavLink key={to} to={to}>{label}</NavLink>)}
            {hasContactSection && (
              <Link to="/#boglanish" aria-current={pathname === '/' && hash === '#boglanish' ? 'location' : undefined}>Bog‘lanish</Link>
            )}
            <NavLink className="cart-link" to="/cart" aria-label={cartLabel}><CartIcon itemCount={itemCount} /></NavLink>
          </nav>
        </div>
      </header>
      <nav className="mobile-nav" aria-label="Mobil navigatsiya">
        {mobile.map(({ to, label, Icon }) => (
          <NavLink key={to} to={to} end><Icon size={19} strokeWidth={1.5} aria-hidden="true" />{label}</NavLink>
        ))}
        <NavLink to="/cart" end aria-label={cartLabel}><CartIcon itemCount={itemCount} />Savat</NavLink>
      </nav>
      <span className="cart-count-status" role="status">{cartLabel}</span>
    </>
  );
}
