import { useLanguage } from '../../i18n/LanguageContext';
import { useId, useLayoutEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ShoppingBag, X } from 'lucide-react';
import { formatPrice } from '../../lib/formatPrice';
import type { MenuDish } from '../../types/menu';
import { DishImage } from './DishImage';
import { QuantitySelector } from './QuantitySelector';
import './dish-modal.css';

type DishModalProps = {
  dish: MenuDish;
  category: string;
  onClose: () => void;
  onAdd: (dish: MenuDish, quantity: number) => void;
};

export function DishModal({ dish, category, onClose, onAdd }: DishModalProps) {
  const { t, language } = useLanguage();
  const dialog = useRef<HTMLDialogElement>(null);
  const title = useId();
  const reduceMotion = useReducedMotion();
  const closing = useRef(false);
  const [showPanel, setShowPanel] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const price = dish.price !== null && (
    <p className="dish-dialog-price">
      {formatPrice(dish.price, dish.currency, language)}
      {dish.oldPrice !== null && dish.oldPrice > dish.price && (
        <del>{formatPrice(dish.oldPrice, dish.currency, language)}</del>
      )}
    </p>
  );

  useLayoutEffect(() => {
    const element = dialog.current;
    if (!element) return;
    const trigger = document.activeElement;
    const root = document.documentElement;
    const body = document.body;
    const rootOverflow = root.style.overflow;
    const bodyOverflow = body.style.overflow;
    element.showModal();
    root.classList.add('dish-dialog-open');
    root.style.overflow = 'hidden';
    body.style.overflow = 'hidden';

    return () => {
      element.close();
      root.style.overflow = rootOverflow;
      body.style.overflow = bodyOverflow;
      root.classList.remove('dish-dialog-open');
      if (trigger instanceof HTMLElement && trigger.isConnected) trigger.focus({ preventScroll: true });
    };
  }, []);

  function dismiss() {
    if (closing.current) return false;
    closing.current = true;
    setShowPanel(false);
    return true;
  }

  return (
    <dialog
      ref={dialog}
      className="dish-dialog"
      aria-labelledby={title}
      onCancel={(event) => {
        event.preventDefault();
        dismiss();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) dismiss();
      }}
    >
      <AnimatePresence onExitComplete={onClose}>
        {showPanel && (
          <motion.div
            key="backdrop"
            className="dish-dialog-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.24 }}
          />
        )}
        {showPanel && (
          <motion.div
            key="panel"
            className="dish-dialog-panel"
            data-has-image={Boolean(dish.image)}
            initial={{ opacity: 0, y: reduceMotion ? 0 : 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: reduceMotion ? 0 : 12 }}
            transition={{ duration: reduceMotion ? 0 : 0.24, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="dish-dialog-tools">
              <span className="dish-dialog-handle" aria-hidden="true" />
              <button className="dish-dialog-close" type="button" aria-label={t("Yopish")} onClick={dismiss}>
                <X size={21} strokeWidth={1.6} aria-hidden="true" />
              </button>
            </div>
            <div className="dish-dialog-content">
              <div className="dish-dialog-media"><DishImage image={dish.image} /></div>
              <div className="dish-dialog-copy">
                <p className="dish-dialog-category">{t(category)}</p>
                <h2 id={title}>{dish.name}</h2>
                {dish.ingredients && (
                  <p className="dish-dialog-ingredients"><strong>{t('Tarkibi')}:</strong> {dish.ingredients}</p>
                )}
                <div className="dish-dialog-meta">
                  {dish.weight && <span>{dish.weight}</span>}
                  {dish.calories && <span>{dish.calories}</span>}
                </div>
                {dish.description && <p className="dish-dialog-description">{dish.description}</p>}
                {dish.available === false && <p>{t("Hozir mavjud emas.")}</p>}
              </div>
            </div>
            {dish.available !== false ? (
              <form className="dish-dialog-actions" onSubmit={(event) => {
                event.preventDefault();
                if (dismiss()) onAdd(dish, quantity);
              }}>
                {price}
                <QuantitySelector quantity={quantity} onChange={setQuantity} />
                <motion.button className="dish-dialog-add" type="submit" whileTap={reduceMotion ? undefined : { scale: 0.98 }}>
                  <ShoppingBag size={17} strokeWidth={1.7} aria-hidden="true" />{t("Savatga qo‘shish")} </motion.button>
              </form>
            ) : price && <div className="dish-dialog-actions">{price}</div>}
          </motion.div>
        )}
      </AnimatePresence>
    </dialog>
  );
}
