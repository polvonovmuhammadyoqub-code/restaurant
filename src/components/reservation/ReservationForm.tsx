import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, CalendarDays, Clock3, Minus, Plus, Users } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { reservationConfig } from '../../config/reservation';
import { formatOrderPhone, normalizeOrderPhone } from '../../lib/orderPhone';
import { getReservationSlots, localDateString, validateReservation } from '../../lib/reservation';
import type { ReservationDraft, ReservationErrors } from '../../types/reservation';

type FieldName = keyof ReservationDraft;
function ErrorMessage({ field, errors }: { field: FieldName; errors: ReservationErrors }) {
  return errors[field] ? <p id={`reservation-${field}-error`} className="reserve-error">{errors[field]}</p> : null;
}

function GuestSelector({ guests, onChange }: { guests: number; onChange: (guests: number) => void }) {
  const reduceMotion = useReducedMotion();
  return (
    <div className="reserve-counter">
      <button
        type="button"
        onClick={() => onChange(guests - 1)}
        disabled={guests <= reservationConfig.minGuests}
        aria-label="Mehmonlar sonini kamaytirish"
      >
        <Minus size={18} aria-hidden="true" />
      </button>
      <motion.output
        key={guests}
        initial={reduceMotion ? false : { opacity: .4 }}
        animate={{ opacity: 1 }}
        transition={{ duration: .18 }}
      >{guests}</motion.output>
      <button
        type="button"
        onClick={() => onChange(guests + 1)}
        disabled={guests >= reservationConfig.maxGuests}
        aria-label="Mehmonlar sonini oshirish"
      >
        <Plus size={18} aria-hidden="true" />
      </button>
    </div>
  );
}

export function ReservationForm({ draft, onChange, onReview }: {
  draft: ReservationDraft;
  onChange: (next: ReservationDraft) => void;
  onReview: (next: ReservationDraft) => void;
}) {
  const [errors, setErrors] = useState<ReservationErrors>({});
  const today = localDateString();
  const slots = getReservationSlots(draft.date);

  function update<Field extends FieldName>(field: Field, value: ReservationDraft[Field]) {
    onChange({ ...draft, [field]: value, ...(field === 'date' ? { time: '' } : {}) });
    setErrors((current) => ({ ...current, [field]: undefined, ...(field === 'date' ? { time: undefined } : {}) }));
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validateReservation(draft);
    setErrors(nextErrors);
    const first = (['name', 'phone', 'guests', 'date', 'time', 'hallId'] as const).find((field) => nextErrors[field]);
    if (first) {
      const target = event.currentTarget.querySelector<HTMLElement>(`[data-field="${first}"]`);
      requestAnimationFrame(() => target?.focus());
      return;
    }
    onReview({
      ...draft,
      name: draft.name.trim(),
      phone: normalizeOrderPhone(draft.phone) ?? draft.phone,
      note: draft.note.trim(),
    });
  }

  function errorProps(field: FieldName) {
    return {
      'data-field': field,
      'aria-invalid': errors[field] ? true : undefined,
      'aria-describedby': errors[field] ? `reservation-${field}-error` : undefined,
    };
  }

  return (
    <form className="reserve-form" noValidate onSubmit={submit}>
      <div className="reserve-booking">
        <div className="reserve-fields">
          <div className="reserve-field">
            <label className="reserve-control-label" htmlFor="reservation-date">
              <CalendarDays size={16} aria-hidden="true" /> Sana
            </label>
            <input id="reservation-date" type="date" min={today} required
              value={draft.date} onChange={(event) => update('date', event.target.value)} {...errorProps('date')} />
            <ErrorMessage field="date" errors={errors} />
          </div>
          <fieldset className="reserve-field" tabIndex={-1} {...errorProps('guests')}>
            <legend><span className="reserve-control-label"><Users size={16} aria-hidden="true" /> Mehmonlar soni</span></legend>
            <GuestSelector guests={draft.guests} onChange={(guests) => update('guests', guests)} />
            <ErrorMessage field="guests" errors={errors} />
          </fieldset>
        </div>
        <fieldset
          className="reserve-field reserve-time"
          tabIndex={-1}
          {...errorProps('time')}
          aria-describedby={[!reservationConfig.scheduleConfirmed ? 'reservation-time-sample' : null,
            errors.time ? 'reservation-time-error' : null].filter(Boolean).join(' ') || undefined}
        >
          <legend><span className="reserve-control-label"><Clock3 size={16} aria-hidden="true" /> Vaqt</span></legend>
          {!reservationConfig.scheduleConfirmed && (
            <p id="reservation-time-sample" className="reserve-hint">Namuna vaqtlar. Restoran jadvali hali tasdiqlanmagan.</p>
          )}
          {slots.length === 0 ? <p className="reserve-hint">Vaqtlar ko‘rinishi uchun boshqa sana tanlang.</p> : (
            <div className="reserve-slots">
              {slots.map((time) => (
                <button
                  type="button"
                  key={time}
                  aria-pressed={draft.time === time}
                  onClick={() => update('time', time)}
                >
                  {time}
                </button>
              ))}
            </div>
          )}
          <ErrorMessage field="time" errors={errors} />
        </fieldset>
      </div>
      <div className="reserve-fields">
        <div className="reserve-field">
          <label htmlFor="reservation-name">Ismingiz</label>
          <input id="reservation-name" autoComplete="name" maxLength={100} required
            value={draft.name} onChange={(event) => update('name', event.target.value)} {...errorProps('name')} />
          <ErrorMessage field="name" errors={errors} />
        </div>
        <div className="reserve-field">
          <label htmlFor="reservation-phone">Telefon raqamingiz</label>
          <input id="reservation-phone" type="tel" autoComplete="tel" inputMode="tel" required
            placeholder="+998 __ ___ __ __" value={formatOrderPhone(draft.phone)}
            onChange={(event) => update('phone', formatOrderPhone(event.target.value))} {...errorProps('phone')} />
          <ErrorMessage field="phone" errors={errors} />
        </div>
      </div>
      {reservationConfig.halls.length > 0 && (
        <div className="reserve-field">
          <label htmlFor="reservation-hall">Zal</label>
          <select id="reservation-hall" value={draft.hallId} onChange={(event) => update('hallId', event.target.value)}
            {...errorProps('hallId')}>
            <option value="">Farqi yo‘q</option>
            {reservationConfig.halls.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
          </select>
          <ErrorMessage field="hallId" errors={errors} />
        </div>
      )}
      <div className="reserve-field">
        <label htmlFor="reservation-note">Qo‘shimcha izoh <span>(ixtiyoriy)</span></label>
        <textarea id="reservation-note" rows={3} maxLength={400} value={draft.note}
          onChange={(event) => update('note', event.target.value)} />
      </div>
      <div className="reserve-actions">
        <button className="button button-primary" type="submit">
          Ma’lumotlarni tekshirish <ArrowRight size={17} aria-hidden="true" />
        </button>
      </div>
    </form>
  );
}
