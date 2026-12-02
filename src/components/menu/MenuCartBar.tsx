import { ArrowRight, ShoppingBag } from 'lucide-react';
import { Link } from 'react-router-dom';
import { CartCountBadge } from '../../features/cart/CartCountBadge';
import { useCart } from '../../features/cart/CartContext';

export function MenuCartBar() {
  const { itemCount } = useCart();

  return (
    <Link
      className="menu-cart-bar"
      to="/cart"
      aria-label={itemCount ? `Savatchani ko‘rish, ${itemCount} ta taom` : undefined}
    >
      <ShoppingBag size={19} strokeWidth={1.5} aria-hidden="true" />
      <span>Savatchani ko‘rish</span>
      <CartCountBadge itemCount={itemCount} />
      <ArrowRight className="menu-cart-arrow" size={17} strokeWidth={1.5} aria-hidden="true" />
    </Link>
  );
}
