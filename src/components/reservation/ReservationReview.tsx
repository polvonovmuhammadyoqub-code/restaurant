import { useRef, useState } from 'react';
import { ArrowLeft, ArrowUpRight, CalendarDays, Check, Clock3, Users } from 'lucide-react';
import { reservationConfig } from '../../config/reservation';
import { formatOrderPhone } from '../../lib/orderPhone';
import { submitReservation } from '../../lib/notifications';
import type { ReservationDraft } from '../../types/reservation';
import { ReservationCall } from './ReservationCall';

const dateFormat = new Intl.DateTimeFormat('uz-Latn-UZ', { dateStyle: 'long' });

export function ReservationReview({ draft, onEdit }: { draft: ReservationDraft; onEdit: () => void }) {
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'failed'>('idle');
  const submitted = useRef(false);
  const hall = reservationConfig.halls.find(({ id }) => id === draft.hallId);
  const visit = [
    { label: 'Sana', value: dateFormat.format(new Date(`${draft.date}T12:00:00`)), Icon: CalendarDays },
    { label: 'Vaqt', value: reservationConfig.scheduleConfirmed ? draft.time : `${draft.time} (namuna)`, Icon: Clock3 },
    { label: 'Mehmonlar soni', value: String(draft.guests), Icon: Users },
  ];
  const details = [
    { label: 'Ism', value: draft.name },
    { label: 'Telefon', value: formatOrderPhone(draft.phone) },
    { label: 'Zal', value: hall?.name },
    { label: 'Qo‘shimcha izoh', value: draft.note },
  ].filter(({ value }) => Boolean(value));

  async function send() {
    if (submitted.current) return;
    submitted.current = true;
    setStatus('sending');

    try {
      const result = await submitReservation(draft);
      if (result.status === 'sent') {
        setStatus('sent');
        return;
      }
    } catch {
      // Keep the draft available when the request could not be acknowledged.
    }

    submitted.current = false;
    setStatus('failed');
  }

  return (
    <>
      <dl className="reserve-review-visit">
        {visit.map(({ label, value, Icon }) => (
          <div key={label}>
            <dt><Icon size={16} aria-hidden="true" />{label}</dt><dd>{value}</dd>
          </div>
        ))}
      </dl>
      <dl className="reserve-review">
        {details.map(({ label, value }) => (
          <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
        ))}
      </dl>
      <div role="status">
        {status === 'sent' && (
          <div className="reserve-notice reserve-notice-success">
            <Check size={18} aria-hidden="true" />
            <div>
              <strong>So‘rovingiz yuborildi</strong>
              <p>Restoran siz bilan bog‘lanadi.</p>
            </div>
          </div>
        )}
        {status === 'failed' && <p className="reserve-notice reserve-notice-error">So‘rov yuborilmadi. Iltimos, qayta urinib ko‘ring.</p>}
      </div>
      {status === 'failed' && <ReservationCall />}
      {status !== 'sent' && (
        <div className="reserve-actions">
          <button className="button" type="button" onClick={onEdit} disabled={status === 'sending'}>
            <ArrowLeft size={16} aria-hidden="true" /> Tahrirlash
          </button>
          <button className="button button-primary" type="button" onClick={send} disabled={status === 'sending'}>
            {status === 'sending' ? 'Yuborilmoqda…' : 'So‘rovni yuborish'} <ArrowUpRight size={17} aria-hidden="true" />
          </button>
        </div>
      )}
    </>
  );
}
