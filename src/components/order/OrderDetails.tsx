import { useLanguage } from '../../i18n/LanguageContext';
import { useState, type ChangeEvent, type FormEvent, type ReactNode } from 'react';
import { ArrowRight } from 'lucide-react';
import { orderConfig } from '../../config/order';
import { formatOrderPhone, normalizeOrderPhone } from '../../lib/orderPhone';
import type { OrderDraft, OrderType } from '../../types/order';

export type OrderFields = {
  name: string;
  phone: string;
  address: string;
  landmark: string;
  note: string;
};

type FieldName = keyof OrderFields;
type FieldErrors = Partial<Record<FieldName, string>>;

function Field({ name, label, error, wide = false, children }: {
  name: FieldName;
  label: string;
  error?: string;
  wide?: boolean;
  children: ReactNode;
}) {
  return (
    <div className={wide ? 'order-field order-field-wide' : 'order-field'}>
      <label htmlFor={`order-${name}`}>{label}</label>
      {children}
      {error && <span className="order-error" id={`order-${name}-error`}>{error}</span>}
    </div>
  );
}

export function OrderDetails({ type, fields, onChange, onBack, onNext }: {
  type: OrderType;
  fields: OrderFields;
  onChange: (name: FieldName, value: string) => void;
  onBack: () => void;
  onNext: (draft: OrderDraft) => void;
}) {
  const { t } = useLanguage();
  const [errors, setErrors] = useState<FieldErrors>({});
  const delivery = type === 'delivery';

  function bindField(name: FieldName) {
    return {
      id: `order-${name}`,
      name,
      value: fields[name],
      'aria-invalid': Boolean(errors[name]),
      'aria-describedby': errors[name] ? `order-${name}-error` : undefined,
      onChange: (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const value = event.target.value;
        onChange(name, name === 'phone' ? formatOrderPhone(value) : value);
        if (errors[name]) setErrors((current) => ({ ...current, [name]: undefined }));
      },
    };
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = fields.name.trim();
    const phone = normalizeOrderPhone(fields.phone);
    const address = fields.address.trim();
    const nextErrors: FieldErrors = {
      name: name ? undefined : "Ismingizni kiriting.",
      phone: phone ? undefined : "To‘g‘ri O‘zbekiston telefon raqamini kiriting.",
      address: delivery && !address ? "Yetkazib berish manzilini kiriting." : undefined,
    };
    const firstError = Object.keys(nextErrors).find((field) => nextErrors[field as FieldName]);
    setErrors(nextErrors);
    if (firstError) {
      const input = event.currentTarget.elements.namedItem(firstError);
      if (input instanceof HTMLElement) requestAnimationFrame(() => input.focus());
      return;
    }
    if (!phone) return;

    onNext({
      type,
      customer: { name, phone },
      delivery: delivery ? { address, landmark: fields.landmark.trim() } : null,
      note: fields.note.trim(),
    });
  }

  return (
    <form noValidate onSubmit={submit}>
      {!delivery && orderConfig.pickupAddress && (
        <p className="order-intro">{t('Olib ketish manzili')} — {orderConfig.pickupAddress}</p>
      )}
      <div className="order-fields">
        <Field name="name" label={t("Ismingiz")} error={errors.name && t(errors.name)}>
          <input {...bindField('name')} autoComplete="name" maxLength={100} required />
        </Field>
        <Field name="phone" label={t("Telefon raqamingiz")} error={errors.phone && t(errors.phone)}>
          <input {...bindField('phone')} type="tel" autoComplete="tel" placeholder="+998 __ ___ __ __" inputMode="tel" required />
        </Field>
        {delivery && (
          <>
            <Field name="address" label={t("Yetkazib berish manzili")} error={errors.address && t(errors.address)} wide>
              <input {...bindField('address')} autoComplete="street-address" maxLength={240} required />
            </Field>
            <Field name="landmark" label={t("Mo‘ljal")} wide>
              <input {...bindField('landmark')} maxLength={160} />
            </Field>
          </>
        )}
        <Field name="note" label={t("Buyurtmaga izoh")} wide>
          <textarea {...bindField('note')} rows={3} maxLength={500} />
        </Field>
      </div>
      <div className="order-actions">
        <button className="button" type="button" onClick={onBack}>{t("Orqaga")}</button>
        <button className="button button-primary" type="submit">{t("Buyurtmani tekshirish")} <ArrowRight size={16} aria-hidden="true" />
        </button>
      </div>
    </form>
  );
}
