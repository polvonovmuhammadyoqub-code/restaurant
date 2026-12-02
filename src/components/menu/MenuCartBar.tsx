import { ArrowRight, ShoppingBag } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { formatPrice } from '../../lib/formatPrice';
import { useCart } from '../../features/cart/CartContext';

export function MenuCartBar() {
  const { itemCount, subtotals } = useCart();
  const subtotal = subtotals[0];

  return (
    <AnimatePresence>
      {itemCount > 0 && (
        <motion.div
          className="menu-cart-dock"
          initial={{ opacity: 0, y: 24, scale: .98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 24, scale: .98 }}
          transition={{ duration: .22 }}
        >
          <Link
            className="menu-cart-bar"
            to="/cart"
            aria-label={`Savatchani ko‘rish, ${itemCount} ta taom`}
          >
            <span className="menu-cart-count">{itemCount}</span>
            <span className="menu-cart-copy">
              <small>Tanlangan taomlar</small>
              <strong>{subtotal ? formatPrice(subtotal.amount, subtotal.currency) : 'Savatchani ko‘rish'}</strong>
            </span>
            <span className="menu-cart-view">
              <ShoppingBag size={16} aria-hidden="true" />
              Ko‘rish
              <ArrowRight size={15} aria-hidden="true" />
            </span>
          </Link>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
