import { motion } from 'framer-motion';
import { Minus, Plus } from 'lucide-react';

export function QuantitySelector({ quantity, onChange }: {
  quantity: number;
  onChange: (quantity: number) => void;
}) {
  return (
    <div className="dish-quantity" role="group" aria-label="Miqdor">
      <motion.button
        type="button"
        aria-label="Miqdorni kamaytirish"
        disabled={quantity <= 1}
        onClick={() => onChange(Math.max(1, quantity - 1))}
        whileTap={{ scale: 0.95 }}
      >
        <Minus size={16} aria-hidden="true" />
      </motion.button>
      <output aria-live="polite">{quantity}</output>
      <motion.button
        type="button"
        aria-label="Miqdorni oshirish"
        onClick={() => onChange(quantity + 1)}
        whileTap={{ scale: 0.95 }}
      >
        <Plus size={16} aria-hidden="true" />
      </motion.button>
    </div>
  );
}
