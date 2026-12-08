import { useLanguage } from '../../i18n/LanguageContext';
import { useState } from 'react';
import { orderConfig } from '../../config/order';
import { testMenu } from '../../data/menu';
import { useCart } from '../../features/cart/CartContext';
import { formatPrice } from '../../lib/formatPrice';
import { getOrderTotals } from '../../lib/orderTotals';
import type { OrderAmount, OrderDraft } from '../../types/order';

function Amounts({ amounts }: { amounts: readonly OrderAmount[] }) {
  const { t, language } = useLanguage();
  if (amounts.length === 0) return <>{t("Narx aniqlanmagan")}</>;
  return amounts.map(({ amount, currency }) => (
    <span className="order-amount" key={currency ?? ''}>{formatPrice(amount, currency, language)}</span>
  ));
}

export function OrderReview({ draft, onBack }: { draft: OrderDraft; onBack: () => void }) {
  const { t, language } = useLanguage();
  const { lines, subtotals } = useCart();
  const [attempted, setAttempted] = useState(false);
  const delivery = draft.type === 'delivery';
  const deliveryFee = delivery ? orderConfig.deliveryFee : null;
  const missingPrice = lines.some(({ unitPrice }) => unitPrice === null);
  const totals = getOrderTotals(subtotals, deliveryFee);
  const contact = testMenu ? null : orderConfig.contact;

  return (
    <div className="order-review">
      <dl className="order-review-details">
        <div><dt>{t("Buyurtma turi")}</dt><dd>{delivery ? t("Yetkazib berish") : t("Olib ketish")}</dd></div>
        <div><dt>{t("Ism")}</dt><dd>{draft.customer.name}</dd></div>
        <div><dt>{t("Telefon")}</dt><dd>{draft.customer.phone}</dd></div>
        {draft.delivery && (
          <>
            <div><dt>{t("Yetkazib berish manzili")}</dt><dd>{draft.delivery.address}</dd></div>
            {draft.delivery.landmark && <div><dt>{t("Mo‘ljal")}</dt><dd>{draft.delivery.landmark}</dd></div>}
          </>
        )}
        {!delivery && orderConfig.pickupAddress && (
          <div><dt>{t("Olib ketish manzili")}</dt><dd>{orderConfig.pickupAddress}</dd></div>
        )}
        {draft.note && <div><dt>{t("Buyurtmaga izoh")}</dt><dd>{draft.note}</dd></div>}
      </dl>

      <h3>{t("Mahsulotlar")}</h3>
      <ul className="order-review-items">
        {lines.map(({ dishId, name, quantity, unitPrice, currency }) => (
          <li key={dishId}>
            <div>{name} <small>× {quantity}</small></div>
            <span>{unitPrice === null ? t("Narx aniqlanmagan") : formatPrice(unitPrice * quantity, currency, language)}</span>
          </li>
        ))}
      </ul>
      <dl className="order-review-totals">
        <div><dt>{t("Oraliq jami")}</dt><dd><Amounts amounts={subtotals} />{missingPrice && <small>{t("Taomlarning ayrim narxlari aniqlanmagan.")}</small>}</dd></div>
        {delivery && <div><dt>{t("Yetkazib berish")}</dt><dd>{deliveryFee ? formatPrice(deliveryFee.amount, deliveryFee.currency, language) : t("Manzil bo‘yicha aniqlashtiriladi")}</dd></div>}
        <div className="order-grand-total">
          <dt>{t("Jami")}</dt>
          <dd>{missingPrice || (delivery && !deliveryFee) ? t("Aniqlashtiriladi") : <Amounts amounts={totals} />}</dd>
        </div>
      </dl>

      <div role="status" className={attempted ? 'order-unavailable' : undefined}>
        {attempted && t("Onlayn qabul qilish hali ulanmagan.")}
      </div>
      {attempted && contact && (contact.phone || contact.telegramUrl || contact.whatsappUrl) && (
        <div className="order-contact" aria-label={t("Restoran bilan bog‘lanish")}>
          {contact.phone && <a className="button" href={`tel:${contact.phone}`}>{t("Qo‘ng‘iroq qilish")}</a>}
          {contact.telegramUrl && <a className="button" href={contact.telegramUrl}>Telegram</a>}
          {contact.whatsappUrl && <a className="button" href={contact.whatsappUrl}>WhatsApp</a>}
        </div>
      )}

      <div className="order-actions">
        <button className="button" type="button" onClick={onBack}>{t("Orqaga")}</button>
        <button className="button button-primary" type="button" onClick={() => setAttempted(true)}>{t("Buyurtmani yuborish")}</button>
      </div>
    </div>
  );
}
