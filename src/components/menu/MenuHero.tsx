import { motion, useReducedMotion } from 'framer-motion';
import { restaurant } from '../../config/restaurant';

export function MenuHero({ previewName }: { previewName?: string }) {
  const reduceMotion = useReducedMotion();
  return (
    <div className="menu-masthead">
      <motion.div
        initial={reduceMotion ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      >
        <p className="menu-wordmark">{restaurant.restaurantName}</p>
        <h1 id="menu-title">Menyu</h1>
        {previewName && <p className="menu-test-note">Test menyu · {previewName}</p>}
      </motion.div>
    </div>
  );
}
