import { useLanguage } from '../../i18n/LanguageContext';
import { useLayoutEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, ShoppingBag, Truck } from 'lucide-react';
import { orderConfig } from '../../config/order';
import { testMenu } from '../../data/menu';
import type { OrderDraft, OrderType } from '../../types/order';
import { OrderDetails, type OrderFields } from './OrderDetails';
import { OrderReview } from './OrderReview';
import './order.css';

const stepNames = ['Savat', 'Buyurtma turi', 'Ma’lumotlar', 'Tasdiqlash'];
const orderOptions = [
  { value: 'delivery', title: 'Yetkazib berish', detail: 'Yetkazib berish manzilini kiriting.',
    confirmed: orderConfig.deliveryConfirmed, icon: Truck },
  { value: 'pickup', title: 'Olib ketish', detail: 'Manzil kiritish talab qilinmaydi.',
    confirmed: orderConfig.pickupConfirmed, icon: ShoppingBag },
] as const;
const draftKey = testMenu ? 'sofra-order-preview-v1' : 'sofra-order-draft-v1';

function isEnabled(type: OrderType) {
  return type === 'delivery' ? orderConfig.deliveryEnabled : orderConfig.pickupEnabled;
}

function storedType(): OrderType | null {
  try {
    const type = sessionStorage.getItem(draftKey);
    return (type === 'delivery' || type === 'pickup') && isEnabled(type) ? type : null;
  } catch {
    return null;
  }
}

export function OrderFlow({ onBack }: { onBack: () => void }) {
  const { t } = useLanguage();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [type, setType] = useState(storedType);
  const [fields, setFields] = useState<OrderFields>({ name: '', phone: '', address: '', landmark: '', note: '' });
  const [draft, setDraft] = useState<OrderDraft | null>(null);
  const section = useRef<HTMLElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const reduceMotion = useReducedMotion();

  useLayoutEffect(() => {
    section.current?.scrollIntoView({ block: 'start', behavior: 'instant' });
    heading.current?.focus({ preventScroll: true });
  }, [step]);

  function selectType(next: OrderType) {
    setType(next);
    try {
      sessionStorage.setItem(draftKey, next);
    } catch {
      // The current checkout remains usable when storage is unavailable.
    }
  }

  return (
    <section className="order-flow" ref={section} aria-labelledby="order-step-title">
      {testMenu && <p className="order-preview-label">{t("Test menyu ·")} {testMenu.restaurant.name}</p>}
      <ol className="order-progress" aria-label={t("Buyurtma bosqichlari")}>
        {stepNames.map((name, index) => (
          <li key={name} aria-current={index === step ? 'step' : undefined} data-complete={index < step}>
            <span aria-hidden="true">{index + 1}</span>
            {t(name)}
          </li>
        ))}
      </ol>
      <h2 id="order-step-title" ref={heading} tabIndex={-1}>{t(stepNames[step])}</h2>
      <motion.div
        className="order-panel"
        key={step}
        initial={reduceMotion ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
      >
        {step === 1 && (
          <form onSubmit={(event) => {
            event.preventDefault();
            if (type && isEnabled(type)) setStep(2);
          }}>
            <p className="order-intro">{t("Buyurtmani tayyorlashingiz mumkin. Onlayn yuborish hali ulanmagan.")}</p>
            <fieldset className="order-options" aria-labelledby="order-step-title">
              {orderOptions.map(({ value, title, detail, confirmed, icon: Icon }) => (
                <label className="order-option" key={value}>
                  <input
                    type="radio"
                    name="orderType"
                    value={value}
                    checked={type === value}
                    disabled={!isEnabled(value)}
                    onChange={() => selectType(value)}
                  />
                  <Icon size={25} strokeWidth={1.5} aria-hidden="true" />
                  <span>
                    <strong>{t(title)}</strong>
                    <small>{isEnabled(value) ? (confirmed ? t(detail) : t("Xizmat hali tasdiqlanmagan.")) : t("Hozir mavjud emas.")}</small>
                  </span>
                </label>
              ))}
            </fieldset>
            <div className="order-actions">
              <button className="button" type="button" onClick={onBack}>{t("Savatga qaytish")}</button>
              <button className="button button-primary" type="submit" disabled={!type || !isEnabled(type)}>{t("Davom etish")} <ArrowRight size={16} aria-hidden="true" />
              </button>
            </div>
          </form>
        )}
        {step === 2 && type && (
          <OrderDetails
            type={type}
            fields={fields}
            onChange={(name, value) => setFields((current) => ({ ...current, [name]: value }))}
            onBack={() => setStep(1)}
            onNext={(next) => {
              setDraft(next);
              setStep(3);
            }}
          />
        )}
        {step === 3 && draft && <OrderReview draft={draft} onBack={() => setStep(2)} />}
      </motion.div>
    </section>
  );
}
