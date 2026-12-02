import { motion, useReducedMotion } from 'framer-motion';
import './cartBadge.css';

export function CartCountBadge({ itemCount }: { itemCount: number }) {
  const reduceMotion = useReducedMotion();
  if (itemCount === 0) return null;

  return (
    <motion.span
      key={itemCount}
      className="cart-count-badge"
      aria-hidden="true"
      initial={reduceMotion ? false : { scale: 0.78 }}
      animate={{ scale: reduceMotion ? 1 : [0.78, 1.06, 1] }}
      transition={{ duration: reduceMotion ? 0 : 0.25, ease: 'easeOut' }}
    >
      {itemCount > 99 ? '99+' : itemCount}
    </motion.span>
  );
}
