import { CalendarDays, House, ShoppingBag, Utensils } from 'lucide-react';
import { motion } from 'framer-motion';
import { Link, NavLink } from 'react-router-dom';
import { restaurant } from '../config/restaurant';

const desktop = [
  ['/menu', 'Menyu'],
  ['/reservation', 'Stol band qilish'],
  ['/delivery', 'Yetkazib berish'],
];

const mobile = [
  { to: '/', label: 'Bosh sahifa', Icon: House },
  { to: '/menu', label: 'Menyu', Icon: Utensils },
  { to: '/reservation', label: 'Band qilish', Icon: CalendarDays },
  { to: '/cart', label: 'Savat', Icon: ShoppingBag },
];

export function Brand() {
  return <span className="brand">{restaurant.restaurantName}<small>{restaurant.subtitle}</small></span>;
}

export function Navigation() {
  return (
    <>
      <motion.header className="header" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <div className="header-inner">
          <Link className="brand-link" to="/" aria-label={`${restaurant.restaurantName} bosh sahifasi`}><Brand /></Link>
          <nav className="desktop-nav" aria-label="Asosiy navigatsiya">
            {desktop.map(([to, label]) => <NavLink key={to} to={to}>{label}</NavLink>)}
            <Link to="/#boglanish">Bog‘lanish</Link>
            <NavLink className="cart-link" to="/cart" aria-label="Savat"><ShoppingBag size={19} /></NavLink>
          </nav>
        </div>
      </motion.header>
      <nav className="mobile-nav" aria-label="Mobil navigatsiya">
        {mobile.map(({ to, label, Icon }) => (
          <NavLink key={to} to={to} end><Icon size={19} strokeWidth={1.5} />{label}</NavLink>
        ))}
      </nav>
    </>
  );
}
