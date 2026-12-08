import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowUpRight, CalendarDays, Check, Clock3, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { reservationConfig } from '../../config/reservation';
import { useLanguage } from '../../i18n/LanguageContext';
import { formatReservationDate } from '../../i18n/language';
import { formatOrderPhone } from '../../lib/orderPhone';
import { submitReservation } from '../../lib/notifications';
import { reservationHall } from '../../lib/reservation';
import type { ReservationDraft } from '../../types/reservation';
import { ReservationCall } from './ReservationCall';

export function ReservationReview({ draft, requestKey, onEdit }: {
  draft: ReservationDraft; requestKey: () => string; onEdit: () => void;
}) {
  const { t, language, locale } = useLanguage();
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'failed'>('idle');
  const [reference, setReference] = useState('');
  const [error, setError] = useState('');
  const submitted = useRef(false);
  const confirmation = useRef<HTMLHeadingElement>(null);
  const hall = reservationHall(draft.hallId);
  const visit = [
    { label: 'Sana', value: formatReservationDate(draft.date, language), Icon: CalendarDays },
    { label: 'Vaqt', value: draft.time, Icon: Clock3 },
    { label: 'Mehmonlar soni', value: new Intl.NumberFormat(locale).format(draft.guests), Icon: Users },
  ];
  const details = [
    { label: 'Zal', value: hall && t(hall.name) },
    { label: 'Ism', value: draft.name },
    { label: 'Aloqa usuli', value: t(draft.phone && draft.telegram ? 'Telefon va Telegram' : draft.phone ? 'Telefon' : 'Telegram') },
    { label: 'Telefon', value: draft.phone && formatOrderPhone(draft.phone) },
    { label: 'Telegram', value: draft.telegram },
    { label: 'Qo‘shimcha izoh', value: draft.note },
  ].filter(({ value }) => Boolean(value));

  useEffect(() => {
    if (status === 'sent') {
      confirmation.current?.scrollIntoView({ block: 'start' });
      confirmation.current?.focus({ preventScroll: true });
    }
  }, [status]);

  async function send() {
    if (submitted.current) return;
    submitted.current = true;
    setStatus('sending');
    const result = await submitReservation(draft, requestKey());
    if (result.status === 'sent' && result.reference) {
      setReference(result.reference);
      setStatus('sent');
      return;
    }
    submitted.current = false;
    setError(result.status === 'failed' && result.reason === 'unavailable' ? 'Onlayn so‘rov xizmati hozircha ishlamayapti.'
      : result.status === 'failed' && result.reason === 'rate_limited' ? 'Biroz kutib, qayta urinib ko‘ring.'
        : result.status === 'failed' && result.reason === 'invalid_input' ? 'Ma’lumotlarni tahrir qilib, qayta yuboring.'
          : 'So‘rov yuborilmadi. Iltimos, qayta urinib ko‘ring.');
    setStatus('failed');
  }

  return <>
    {status === 'sent' && <div className="reserve-confirmation">
      <Check size={24} aria-hidden="true" />
      <h3 ref={confirmation} tabIndex={-1}>{t('Band qilish so‘rovingiz qabul qilindi!')}</h3>
      <p>{t('Restoran administratori siz bilan bog‘lanib, bandlovingizni tasdiqlaydi.')}</p>
      <p className="reserve-reference">{t('So‘rov raqami')} <strong>{reference}</strong></p>
    </div>}
    <dl className="reserve-review-visit">
      {visit.map(({ label, value, Icon }) => <div key={label}>
        <dt><Icon size={16} aria-hidden="true" />{t(label)}</dt><dd>{value}</dd>
      </div>)}
    </dl>
    {!reservationConfig.scheduleConfirmed && status !== 'sent' && (
      <p className="reserve-hint">{t('Vaqt Toshkent vaqti bilan. Restoran so‘ralgan vaqtni alohida tasdiqlaydi.')}</p>
    )}
    <dl className="reserve-review">
      {details.map(({ label, value }) => <div key={label}><dt>{t(label)}</dt><dd>{value}</dd></div>)}
    </dl>
    {status === 'failed' && <>
      <p role="alert" className="reserve-notice reserve-notice-error">{t(error)}</p>
      <ReservationCall />
    </>}
    {status === 'sent' ? <div className="reserve-actions">
      <Link className="button" to="/">{t('Bosh sahifaga qaytish')}</Link>
      <Link className="button button-primary" to="/menu">{t('Menyuni ko‘rish')} <ArrowUpRight size={16} aria-hidden="true" /></Link>
    </div> : <div className="reserve-actions">
      <button className="button" type="button" onClick={onEdit} disabled={status === 'sending'}>
        <ArrowLeft size={16} aria-hidden="true" /> {t('Tahrirlash')}
      </button>
      <button className="button button-primary" type="button" onClick={() => void send()} disabled={status === 'sending'}>
        {t(status === 'sending' ? 'Yuborilmoqda…' : 'Band qilish so‘rovini yuborish')} <ArrowUpRight size={17} aria-hidden="true" />
      </button>
    </div>}
  </>;
}
