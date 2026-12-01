import { motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, Plus } from 'lucide-react';
import type { MenuDish } from '../../types/menu';
import { formatPrice } from '../../lib/formatPrice';
import { DishImage } from './DishImage';

export function DishCard({ dish, category, index, onOpen, onAdd }: {
  dish: MenuDish;
  category: string;
  index: number;
  onOpen: () => void;
  onAdd: () => void;
}) {
  const reduceMotion = useReducedMotion();
  return (
    <motion.li
      className="menu-dish"
      initial={reduceMotion ? false : { opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: Math.min(index, 5) * 0.035, ease: [0.22, 1, 0.36, 1] }}
    >
      <DishImage image={dish.image} />
      <button className="menu-open-dish" type="button" aria-label={`Taomni ko‘rish: ${dish.name}`} onClick={onOpen}>
        <ArrowUpRight className="menu-open-icon" size={18} aria-hidden="true" />
      </button>
      <div className="menu-dish-details">
        <div className="menu-dish-type">
          <span className="menu-dish-category">{category}</span>
          {dish.weight && <span>{dish.weight}</span>}
          {dish.available === false && <span>Hozir mavjud emas</span>}
        </div>
        <h3>{dish.name}</h3>
        {dish.description && <p className="menu-description">{dish.description}</p>}
        {dish.ingredients && <p className="menu-description"><strong>Tarkibi</strong> {dish.ingredients}</p>}
        <div className="menu-dish-footer">
          {dish.price !== null && (
            <div className="menu-price">
              {dish.oldPrice !== null && <del>{formatPrice(dish.oldPrice, dish.currency)}</del>}
              <span>{formatPrice(dish.price, dish.currency)}</span>
            </div>
          )}
          <motion.button
            type="button"
            className="menu-add"
            aria-label={`Savatga qo‘shish: ${dish.name}`}
            disabled={dish.available === false}
            onClick={onAdd}
            whileTap={reduceMotion ? undefined : { scale: 0.97 }}
          >
            <Plus size={21} aria-hidden="true" />
          </motion.button>
        </div>
      </div>
    </motion.li>
  );
}
