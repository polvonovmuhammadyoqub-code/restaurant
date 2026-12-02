import { motion, useReducedMotion } from 'framer-motion';
import { Minus, Plus } from 'lucide-react';
import type { MenuDish } from '../../types/menu';
import { formatPrice } from '../../lib/formatPrice';
import { DishImage } from './DishImage';

export function DishCard({ dish, index, quantity, onOpen, onAdd, onIncrement, onDecrement }: {
  dish: MenuDish;
  index: number;
  quantity: number;
  onOpen: () => void;
  onAdd: () => void;
  onIncrement: () => void;
  onDecrement: () => void;
}) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.li
      className="menu-dish"
      initial={reduceMotion ? false : { opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.32, delay: Math.min(index, 5) * 0.025, ease: [0.22, 1, 0.36, 1] }}
    >
      <DishImage image={dish.image} />

      <button
        className="menu-open-dish"
        type="button"
        aria-label={`Taom haqida ma’lumot: ${dish.name}`}
        onClick={onOpen}
      />

      <div className="menu-dish-overlay" aria-hidden="true">
        <h3>{dish.name}</h3>
        {dish.price !== null && <span>{formatPrice(dish.price, dish.currency)}</span>}
      </div>

      <div className="menu-quantity-control" aria-label={`${dish.name} miqdori`}>
        {quantity > 0 ? (
          <>
            <motion.button
              type="button"
              aria-label={`${dish.name} miqdorini kamaytirish`}
              onClick={onDecrement}
              whileTap={reduceMotion ? undefined : { scale: 0.92 }}
            >
              <Minus size={16} aria-hidden="true" />
            </motion.button>
            <output aria-live="polite">{quantity}</output>
            <motion.button
              type="button"
              aria-label={`${dish.name} miqdorini oshirish`}
              onClick={onIncrement}
              whileTap={reduceMotion ? undefined : { scale: 0.92 }}
            >
              <Plus size={16} aria-hidden="true" />
            </motion.button>
          </>
        ) : (
          <motion.button
            className="menu-add"
            type="button"
            aria-label={`Savatga qo‘shish: ${dish.name}`}
            disabled={dish.available === false}
            onClick={onAdd}
            whileTap={reduceMotion ? undefined : { scale: 0.92 }}
          >
            <Plus size={19} aria-hidden="true" />
          </motion.button>
        )}
      </div>
    </motion.li>
  );
}
