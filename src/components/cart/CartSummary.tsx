import { useLanguage } from '../../i18n/LanguageContext';
import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { orderConfig } from '../../config/order';
import { useCart } from '../../features/cart/CartContext';
import { formatPrice } from '../../lib/formatPrice';
import type { OrderAmount } from '../../types/order';
import { getOrderTotals } from '../../lib/orderTotals';

function Amounts({ amounts }: { amounts: OrderAmount[] }) {
  const { t, language } = useLanguage();
  return amounts.length > 0 ? (
    <span className="cart-amounts">{amounts.map(({ amount, currency }) => (
      <span key={currency ?? ''}>{formatPrice(amount, currency, language)}</span>
    ))}</span>
  ) : <span>{t("Narx ko‘rsatilmagan")}</span>;
}

export function CheckoutLink() {
  const { t } = useLanguage();
  return <Link to="/delivery" className="button button-primary cart-checkout-button">{t("Buyurtmani davom ettirish")} <ArrowUpRight size={17} aria-hidden="true" />
  </Link>;
}

export function CartSummary() {
  const { t, language, locale } = useLanguage();
  const { itemCount, subtotals, lines } = useCart();
  const fee = orderConfig.deliveryEnabled ? orderConfig.deliveryFee : null;
  const feePending = orderConfig.deliveryEnabled && !fee;
  const missingPrice = lines.some(({ unitPrice }) => unitPrice === null);

  return (
    <>
      <motion.aside className="cart-summary" aria-label={t("Buyurtma hisobi")} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <h2>{t("Buyurtma hisobi")}</h2>
        <dl>
          <div><dt>{t("Mahsulotlar")}</dt><dd>{new Intl.NumberFormat(locale).format(itemCount)} {t('ta')}</dd></div>
          <div className="cart-subtotal"><dt>{t("Oraliq jami")}</dt><dd><Amounts amounts={subtotals} /></dd></div>
          {orderConfig.deliveryEnabled && (
            <div className="cart-delivery"><dt>{t("Yetkazib berish")}</dt><dd>{fee ? formatPrice(fee.amount, fee.currency, language) : t("Narx tasdiqlanmagan")}</dd></div>
          )}
          <div className="cart-grand-total">
            <dt>{t("Jami")}</dt>
            <dd>{missingPrice ? <span>{t("Narxlar to‘liq emas")}</span> : feePending ? <span>{t("Buyurtma turiga bog‘liq")}</span> : <Amounts amounts={getOrderTotals(subtotals, fee)} />}</dd>
          </div>
        </dl>
        <div className="cart-checkout-desktop"><CheckoutLink /></div>
      </motion.aside>
      <motion.div className="cart-checkout-dock" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        {subtotals.length > 0 && <div className="cart-dock-total"><span>{t("Oraliq jami")}</span><Amounts amounts={subtotals} /></div>}
        <CheckoutLink />
      </motion.div>
    </>
  );
}
