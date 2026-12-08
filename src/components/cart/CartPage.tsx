import { useLanguage } from '../../i18n/LanguageContext';
import { useRef } from 'react';
import { AnimatePresence } from 'framer-motion';
import { testMenu } from '../../data/menu';
import { useCart } from '../../features/cart/CartContext';
import { CartEmpty } from './CartEmpty';
import { CartItem } from './CartItem';
import { CartSummary } from './CartSummary';

export function CartPage() {
  const { t } = useLanguage();
  const { lines, clear } = useCart();
  const confirm = useRef<HTMLDialogElement>(null);
  const title = useRef<HTMLHeadingElement>(null);

  return (
    <section className="cart-page" aria-labelledby="cart-title" data-has-items={lines.length > 0}>
      <header className="cart-head">
        <div>
          <h1 id="cart-title" tabIndex={-1} ref={title}>{t("Savat")}</h1>
          {testMenu && <p>{t("Test menyu ·")} {testMenu.restaurant.name}</p>}
        </div>
        {lines.length > 0 && (
          <button className="cart-clear" type="button" onClick={() => confirm.current?.showModal()}>{t("Savatni tozalash")}</button>
        )}
      </header>

      <div className="cart-layout">
        <div>
          <ul className="cart-list" aria-label={t("Savatdagi taomlar")}>
            <AnimatePresence initial={false}>
              {lines.map((line) => <CartItem key={line.dishId} line={line} />)}
            </AnimatePresence>
          </ul>
          {lines.length === 0 && <CartEmpty />}
        </div>
        {lines.length > 0 && <CartSummary />}
      </div>

      <dialog ref={confirm} className="cart-confirm" aria-labelledby="cart-clear-title">
        <h2 id="cart-clear-title">{t("Savatni tozalash?")}</h2>
        <p>{t("Savatdagi barcha taomlar olib tashlanadi.")}</p>
        <form method="dialog">
          <button className="button" type="submit" autoFocus>{t("Bekor qilish")}</button>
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
