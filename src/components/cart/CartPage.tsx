import { useRef } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, ShoppingBag } from 'lucide-react';
import { Link } from 'react-router-dom';
import { testMenu } from '../../data/menu';
import { useCart } from '../../features/cart/CartContext';
import { CartItem } from './CartItem';
import { CartSummary } from './CartSummary';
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

export function CartPage() {
  const { lines, clear } = useCart();
  const confirm = useRef<HTMLDialogElement>(null);
  const title = useRef<HTMLHeadingElement>(null);

  return (
    <section className="cart-page" aria-labelledby="cart-title" data-has-items={lines.length > 0}>
      <header className="cart-head">
        <div>
          <h1 id="cart-title" tabIndex={-1} ref={title}>Savat</h1>
          {testMenu && <p>Test menyu · {testMenu.restaurant.name}</p>}
        </div>
        {lines.length > 0 && (
          <button className="cart-clear" type="button" onClick={() => confirm.current?.showModal()}>Savatni tozalash</button>
        )}
      </header>

      <div className="cart-layout">
        <div>
          <ul className="cart-list" aria-label="Savatdagi taomlar">
            <AnimatePresence initial={false}>
              {lines.map((line) => <CartItem key={line.dishId} line={line} />)}
            </AnimatePresence>
          </ul>
          {lines.length === 0 && <CartEmpty />}
        </div>
        {lines.length > 0 && <CartSummary />}
      </div>

      <dialog ref={confirm} className="cart-confirm" aria-labelledby="cart-clear-title">
        <h2 id="cart-clear-title">Savatni tozalash?</h2>
        <p>Savatdagi barcha taomlar olib tashlanadi.</p>
        <form method="dialog">
          <button className="button" type="submit" autoFocus>Bekor qilish</button>
          <button className="button button-primary" type="submit" onClick={() => {
            confirm.current?.close();
            clear();
            title.current?.focus();
          }}>Ha, tozalash</button>
        </form>
      </dialog>
    </section>
  );
}
