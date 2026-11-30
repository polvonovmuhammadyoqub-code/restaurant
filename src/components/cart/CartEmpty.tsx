import { motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, ShoppingBag } from 'lucide-react';
import { Link } from 'react-router-dom';
import './cart.css';

export function CartEmpty() {
  const reduceMotion = useReducedMotion();
  return (
    <motion.div className="cart-empty" initial={reduceMotion ? false : { opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }}>
      <ShoppingBag size={34} strokeWidth={1.25} aria-hidden="true" />
      <p>Savatingiz hozircha bo‘sh.</p>
      <Link className="button button-primary" to="/menu">Menyuni ko‘rish <ArrowUpRight size={16} aria-hidden="true" /></Link>
    </motion.div>
  );
}
