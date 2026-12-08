import { useLanguage } from '../i18n/LanguageContext';
import { Send } from 'lucide-react';
import { useRef, useState, type FormEvent } from 'react';
import { sendNotificationWithStatus } from '../lib/notifications';
import { formatOrderPhone, normalizeOrderPhone } from '../lib/orderPhone';
import './feedback.css';

type FeedbackFields = {
  name: string;
  phone: string;
  message: string;
};

type FeedbackErrors = Partial<Record<'phone' | 'message', string>>;
type SubmissionState = 'idle' | 'sending' | 'success' | 'failure' | 'unavailable';

const emptyFields: FeedbackFields = { name: '', phone: '', message: '' };
const minMessageLength = 10;
const maxMessageLength = 1800;

export function FeedbackSection() {
  const { t } = useLanguage();
  const [fields, setFields] = useState<FeedbackFields>(emptyFields);
  const [errors, setErrors] = useState<FeedbackErrors>({});
  const [status, setStatus] = useState<SubmissionState>('idle');
  const inFlight = useRef(false);

  function update(field: keyof FeedbackFields, value: string) {
    setFields((current) => ({ ...current, [field]: value }));
    if (field !== 'name' && errors[field]) {
      setErrors((current) => ({ ...current, [field]: undefined }));
    }
    if (status !== 'idle' && status !== 'sending') setStatus('idle');
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (inFlight.current) return;

    const form = event.currentTarget;
    const name = fields.name.trim();
    const phone = fields.phone.trim();
    const message = fields.message.trim();
    const normalizedPhone = phone ? normalizeOrderPhone(phone) : undefined;

    const nextErrors: FeedbackErrors = {};
    if (!message) nextErrors.message = "Fikr yoki shikoyatingizni kiriting.";
    else if (message.length < minMessageLength || message.length > maxMessageLength) {
      nextErrors.message = "Xabar 10–1800 belgidan iborat bo‘lishi kerak.";
    }
    if (phone && !normalizedPhone) nextErrors.phone = "Telefon raqamini to‘liq kiriting.";

    setErrors(nextErrors);
    const firstError = nextErrors.phone ? 'phone' : nextErrors.message ? 'message' : null;
    if (firstError) {
      requestAnimationFrame(() => form.querySelector<HTMLElement>(`#feedback-${firstError}`)?.focus());
      return;
    }

    inFlight.current = true;
    setStatus('sending');
    try {
      const result = await sendNotificationWithStatus({
        kind: 'feedback',
        name: name || undefined,
        phone: normalizedPhone ?? undefined,
        message,
      });
      if (result === 'sent') {
        setFields(emptyFields);
        setStatus('success');
      } else if (result === 'unavailable') {
        setStatus('unavailable');
      } else {
        setStatus('failure');
      }
    } catch {
      setStatus('failure');
    } finally {
      inFlight.current = false;
    }
  }

  const sending = status === 'sending';
  return (
    <section className="feedback-section" aria-labelledby="feedback-title">
      <div className="feedback-intro">
        <h2 id="feedback-title">{t("Fikr va mulohazalar")}</h2>
        <p>{t('Fikr, taklif yoki shikoyatingizni bizga yuboring.')}</p>
      </div>

      <form className="feedback-form" onSubmit={submit} aria-busy={sending} noValidate>
        <div className="feedback-identity">
          <div className="feedback-field">
            <label htmlFor="feedback-name">{t("Ism")} <span>{t("(ixtiyoriy)")}</span></label>
            <input
              id="feedback-name"
              name="name"
              value={fields.name}
              autoComplete="name"
              maxLength={100}
              readOnly={sending}
              onChange={(event) => update('name', event.target.value)}
            />
          </div>
          <div className="feedback-field">
            <label htmlFor="feedback-phone">{t("Telefon")} <span>{t("(ixtiyoriy)")}</span></label>
            <input
              id="feedback-phone"
              name="phone"
              type="tel"
              value={fields.phone}
              autoComplete="tel"
              maxLength={32}
              readOnly={sending}
              aria-invalid={Boolean(errors.phone)}
              aria-describedby={errors.phone ? 'feedback-phone-error' : undefined}
              onChange={(event) => update('phone', formatOrderPhone(event.target.value))}
            />
            {errors.phone && <p className="feedback-error" id="feedback-phone-error">{t(errors.phone)}</p>}
          </div>
        </div>
        <div className="feedback-field">
          <label htmlFor="feedback-message">{t("Fikr yoki shikoyat")}</label>
          <textarea
            id="feedback-message"
            name="message"
            value={fields.message}
            rows={5}
            maxLength={maxMessageLength}
            required
            readOnly={sending}
            aria-invalid={Boolean(errors.message)}
            aria-describedby={errors.message ? 'feedback-message-error' : undefined}
            onChange={(event) => update('message', event.target.value)}
          />
          {errors.message && <p className="feedback-error" id="feedback-message-error">{t(errors.message)}</p>}
        </div>
        <div className="feedback-actions">
          <button className="button button-primary" type="submit" disabled={sending}>
            {sending ? t("Yuborilmoqda…") : t("Yuborish")}
            <Send size={16} aria-hidden="true" />
          </button>
          <p className="feedback-status" data-status={status} role="status">
            {status === 'success' && t('Rahmat. Xabaringiz yuborildi.')}
            {status === 'unavailable' && t("Xabar yuborish xizmati hozircha ulanmagan.")}
            {status === 'failure' && t("Xabar yuborilmadi. Iltimos, qayta urinib ko‘ring.")}
          </p>
        </div>
      </form>
    </section>
  );
}
