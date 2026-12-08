import { ArrowRight, CalendarDays, Check, Clock3, Minus, Plus, Users } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { reservationConfig } from '../../config/reservation';
import { roomDetails } from '../../config/rooms';
import { useLanguage } from '../../i18n/LanguageContext';
import { formatOrderPhone, normalizeOrderPhone } from '../../lib/orderPhone';
import { getReservationSlots, localDateString, normalizeTelegram, restaurantTime, validateReservation } from '../../lib/reservation';
import type { ReservationDraft, ReservationErrors } from '../../types/reservation';
import { RoomVisual } from '../gallery/RoomVisual';

type FieldName = keyof ReservationDraft;

export function ReservationForm({ draft, onChange, onReview }: {
  draft: ReservationDraft;
  onChange: (next: ReservationDraft) => void;
  onReview: (next: ReservationDraft) => void;
}) {
  const { t, locale } = useLanguage();
  const [errors, setErrors] = useState<ReservationErrors>({});
  const now = restaurantTime();
  const today = localDateString(now);
  const slots = reservationConfig.scheduleConfirmed ? getReservationSlots(draft.date, now) : [];
  const number = new Intl.NumberFormat(locale);

  function update<Field extends FieldName>(field: Field, value: ReservationDraft[Field]) {
    onChange({ ...draft, [field]: value, ...(field === 'date' && reservationConfig.scheduleConfirmed ? { time: '' } : {}) });
    setErrors((current) => ({
      ...current, [field]: undefined,
      ...((field === 'phone' || field === 'telegram') && { phone: undefined, telegram: undefined }),
      ...(field === 'date' && { time: undefined }),
    }));
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validateReservation(draft, restaurantTime(), true);
    setErrors(nextErrors);
    const first = (['hallId', 'date', 'guests', 'time', 'name', 'phone', 'telegram'] as const).find((field) => nextErrors[field]);
    if (first) {
      const target = event.currentTarget.querySelector<HTMLElement>(`[data-field="${first}"]`);
      requestAnimationFrame(() => { target?.focus(); target?.scrollIntoView({ block: 'nearest' }); });
      return;
    }
    onReview({
      ...draft, name: draft.name.trim(), phone: normalizeOrderPhone(draft.phone) ?? '',
      telegram: normalizeTelegram(draft.telegram ?? '') ?? '', note: draft.note.trim(),
    });
  }

  function errorProps(field: FieldName) {
    return {
      'data-field': field,
      'aria-invalid': errors[field] ? true as const : undefined,
      'aria-describedby': errors[field] ? `reservation-${field}-error` : undefined,
    };
  }

  function error(field: FieldName) {
    const text = errors[field];
    return text ? <p id={`reservation-${field}-error`} className="reserve-error">
      {field === 'guests' ? `${t('Mehmonlar soni')}: ${number.format(reservationConfig.minGuests)}–${number.format(reservationConfig.maxGuests)}` : t(text)}
    </p> : null;
  }

  return <form className="reserve-form" noValidate onSubmit={submit}>
    <fieldset className="reserve-field reserve-room-field" tabIndex={-1} {...errorProps('hallId')}>
      <legend>{t('Qaysi zalni band qilmoqchisiz?')}</legend>
      <div className="reserve-room-grid">
        {reservationConfig.halls.map(({ id, name }) => <label className="reserve-room" key={id}>
          <input type="radio" name="room" value={id} required checked={draft.hallId === id}
            onChange={() => update('hallId', id)} />
          <RoomVisual id={id} name={t(name)} compact />
          <span className="reserve-room-copy">
            <strong>{t(name)}</strong>
            <small>{t(roomDetails[id].description)}</small>
          </span>
          {draft.hallId === id && <Check className="reserve-room-check" size={16} aria-hidden="true" />}
        </label>)}
      </div>
      {error('hallId')}
    </fieldset>
    <div className="reserve-booking">
      <div className="reserve-fields">
        <div className="reserve-field">
          <label className="reserve-control-label" htmlFor="reservation-date"><CalendarDays size={16} aria-hidden="true" />{t('Sana')}</label>
          <input id="reservation-date" type="date" min={today} required
            value={draft.date} onChange={(event) => update('date', event.target.value)} {...errorProps('date')} />
          {error('date')}
        </div>
        <fieldset className="reserve-field" tabIndex={-1} {...errorProps('guests')}>
          <legend><span className="reserve-control-label"><Users size={16} aria-hidden="true" />{t('Mehmonlar soni')}</span></legend>
          <div className="reserve-counter">
            <button type="button" onClick={() => update('guests', draft.guests - 1)}
              disabled={draft.guests <= reservationConfig.minGuests} aria-label={t('Mehmonlar sonini kamaytirish')}>
              <Minus size={18} aria-hidden="true" />
            </button>
            <output aria-live="polite">{number.format(draft.guests)}</output>
            <button type="button" onClick={() => update('guests', draft.guests + 1)}
              disabled={draft.guests >= reservationConfig.maxGuests} aria-label={t('Mehmonlar sonini oshirish')}>
              <Plus size={18} aria-hidden="true" />
            </button>
          </div>
          {error('guests')}
        </fieldset>
      </div>
      <fieldset className="reserve-field reserve-time" tabIndex={-1}
        {...(reservationConfig.scheduleConfirmed ? errorProps('time') : {})}>
        <legend><span className="reserve-control-label"><Clock3 size={16} aria-hidden="true" />{t('Vaqt')}</span></legend>
        {!reservationConfig.scheduleConfirmed ? <>
          <input id="reservation-time" type="time" required value={draft.time} aria-label={t('So‘ralgan vaqt')}
            onChange={(event) => update('time', event.target.value)} {...errorProps('time')}
            aria-describedby={errors.time ? 'reservation-time-hint reservation-time-error' : 'reservation-time-hint'} />
          <p id="reservation-time-hint" className="reserve-hint">{t('Vaqt Toshkent vaqti bilan. Restoran so‘ralgan vaqtni alohida tasdiqlaydi.')}</p>
        </> : slots.length === 0 ? <p className="reserve-hint">{t('Vaqtlar ko‘rinishi uchun boshqa sana tanlang.')}</p> : (
          <div className="reserve-slots">
            {slots.map((time) => <button type="button" key={time} aria-pressed={draft.time === time}
              onClick={() => update('time', time)}>{time}</button>)}
          </div>
        )}
        {error('time')}
      </fieldset>
    </div>
    <fieldset className="reserve-field reserve-contact">
      <legend>{t('Aloqa ma’lumotlari')}</legend>
      <p id="reservation-contact-hint" className="reserve-hint">{t('Telefon yoki Telegram orqali bog‘lanamiz. Ikkalasini ham kiritishingiz mumkin.')}</p>
      <div className="reserve-field">
        <label htmlFor="reservation-name">{t('To‘liq ismingiz')}</label>
        <input id="reservation-name" autoComplete="name" maxLength={100} required
          value={draft.name} onChange={(event) => update('name', event.target.value)} {...errorProps('name')} />
        {error('name')}
      </div>
      <div className="reserve-fields">
        <div className="reserve-field">
          <label htmlFor="reservation-phone">{t('Telefon raqamingiz')}</label>
          <input id="reservation-phone" type="tel" autoComplete="tel" placeholder="+998 XX XXX XX XX"
            value={draft.phone} maxLength={25}
            onChange={(event) => update('phone', event.target.value ? formatOrderPhone(event.target.value) : '')}
            {...errorProps('phone')} aria-describedby={errors.phone ? 'reservation-phone-error' : 'reservation-contact-hint'} />
          {error('phone')}
        </div>
        <div className="reserve-field">
          <label htmlFor="reservation-telegram">{t('Telegram nomi')}</label>
          <input id="reservation-telegram" placeholder="@username" autoCapitalize="none" spellCheck={false}
            maxLength={33} value={draft.telegram ?? ''} onChange={(event) => update('telegram', event.target.value)}
            {...errorProps('telegram')} aria-describedby={errors.telegram ? 'reservation-telegram-error' : 'reservation-contact-hint'} />
          {errors.telegram !== errors.phone && error('telegram')}
          {errors.telegram && errors.telegram === errors.phone && (
            <p className="visually-hidden" id="reservation-telegram-error">{t(errors.telegram)}</p>
          )}
        </div>
      </div>
      <div className="reserve-field">
        <label htmlFor="reservation-note">{t('Qo‘shimcha izoh')} <span>{t('(ixtiyoriy)')}</span></label>
        <textarea id="reservation-note" rows={3} maxLength={400} value={draft.note}
          onChange={(event) => update('note', event.target.value)} />
      </div>
    </fieldset>
    <div className="reserve-actions">
      <button className="button button-primary" type="submit">{t('Ma’lumotlarni tekshirish')} <ArrowRight size={17} aria-hidden="true" /></button>
    </div>
  </form>;
}
