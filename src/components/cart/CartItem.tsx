import { motion, useReducedMotion } from 'framer-motion';
import { Minus, Plus, Trash2 } from 'lucide-react';
import type { CartLine } from '../../features/cart/cartTypes';
import { useCart } from '../../features/cart/CartContext';
import { formatPrice } from '../../lib/formatPrice';
import { DishImage } from '../menu/DishImage';

export function CartItem({ line }: { line: CartLine }) {
  const { increment, decrement, remove } = useCart();
  const reduceMotion = useReducedMotion();
  const { dishId, name, quantity, unitPrice, currency } = line;

  return (
    <motion.li
      className="cart-item"
      layout={!reduceMotion}
      exit={reduceMotion ? { opacity: 0 } : { opacity: 0, x: -10 }}
      transition={{ duration: reduceMotion ? 0 : 0.22, ease: [0.22, 1, 0.36, 1] }}
    >
      <DishImage image={line.image ?? null} />
      <div className="cart-item-copy">
        <h2>{name}</h2>
        {unitPrice !== null && <p>{formatPrice(unitPrice, currency)} <span> / dona</span></p>}
      </div>
      <div className="cart-item-actions">
        <div className="cart-quantity" role="group" aria-label={`Miqdor: ${name}`}>
          <button type="button" disabled={quantity === 1} aria-label={`Miqdorni kamaytirish: ${name}`} onClick={() => decrement(dishId)}>
            <Minus size={16} aria-hidden="true" />
          </button>
          <motion.output
            key={quantity}
            aria-label={`Miqdor: ${quantity}`}
            initial={reduceMotion ? false : { opacity: 0.45 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.18 }}
          >{quantity}</motion.output>
          <button type="button" aria-label={`Miqdorni oshirish: ${name}`} onClick={() => increment(dishId)}>
            <Plus size={16} aria-hidden="true" />
          </button>
        </div>
        {unitPrice !== null && <strong className="cart-line-total">{formatPrice(unitPrice * quantity, currency)}</strong>}
      </div>
      <button type="button" className="cart-remove" aria-label={`Olib tashlash: ${name}`} onClick={() => remove(dishId)}>
        <Trash2 size={19} strokeWidth={1.5} aria-hidden="true" />
      </button>
    </motion.li>
  );
}
