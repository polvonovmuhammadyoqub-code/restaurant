import { ArrowRight } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useLayoutEffect } from 'react';
import { createPortal } from 'react-dom';
import { Link, useLocation } from 'react-router-dom';
import { formatPrice } from '../../lib/formatPrice';
import { useCart } from '../../features/cart/CartContext';
import { useLanguage } from '../../i18n/LanguageContext';

export function MenuCartBar() {
  const { t, locale, language } = useLanguage();
  const { itemCount, subtotals } = useCart();
  const { search } = useLocation();
  const reduce = useReducedMotion();
  const visible = itemCount > 0;
  const count = new Intl.NumberFormat(locale).format(itemCount);

  useLayoutEffect(() => {
    document.documentElement.toggleAttribute('data-menu-cart', visible);
    return () => document.documentElement.removeAttribute('data-menu-cart');
  }, [visible]);

  return createPortal(
    <AnimatePresence>
      {visible && (
        <motion.aside className="menu-cart-dock"
          initial={reduce ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduce ? undefined : { opacity: 0, y: 5 }}
          transition={{ duration: reduce ? 0 : .2 }}>
          <Link className="menu-cart-bar" to={{ pathname: '/cart', search }}
            aria-label={`${t('Savatchani ko‘rish')}, ${t('Tanlangan taomlar')}: ${count}`}>
            <span className="menu-cart-count">{count}</span>
            <span className="menu-cart-copy">
              {subtotals.length ? subtotals.map(({ amount, currency }) => (
                <strong key={currency ?? ''}>{formatPrice(amount, currency, language)}</strong>
              )) : <strong>{t('Narx aniqlanmagan')}</strong>}
            </span>
            <span className="menu-cart-view">{t('Savat')} <ArrowRight size={16} aria-hidden="true" /></span>
          </Link>
        </motion.aside>
      )}
    </AnimatePresence>, document.body,
  );
}
