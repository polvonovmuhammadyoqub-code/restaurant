import { useState } from 'react';
import { ArrowLeft, ArrowUpRight, CalendarDays, Clock3, Users } from 'lucide-react';
import { reservationConfig } from '../../config/reservation';
import { formatOrderPhone } from '../../lib/orderPhone';
import { submitReservation } from '../../lib/reservation';
import type { ReservationDraft, ReservationSubmission } from '../../types/reservation';
import { ContactActions, hasContactActions } from '../contact/ContactActions';

const dateFormat = new Intl.DateTimeFormat('uz-Latn-UZ', { dateStyle: 'long' });

export function ReservationReview({ draft, onEdit }: { draft: ReservationDraft; onEdit: () => void }) {
  const [status, setStatus] = useState<ReservationSubmission['status'] | null>(null);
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
      <div role="status" className={status === 'unavailable' ? 'reserve-unavailable' : undefined}>
        {status === 'unavailable' && (
          <>
            <p>Onlayn bron qabul qilish hali ulanmagan.</p>
            {hasContactActions ? <ContactActions className="reservation-contact-actions" /> :
              <p>Restoranning aloqa ma’lumotlari hozircha e’lon qilinmagan.</p>}
          </>
        )}
      </div>
      <div className="reserve-actions">
        <button className="button" type="button" onClick={onEdit}><ArrowLeft size={16} aria-hidden="true" /> Tahrirlash</button>
        <button className="button button-primary" type="button" onClick={async () => {
          const result = await submitReservation(draft);
          setStatus(result.status);
        }}>So‘rovni yuborish <ArrowUpRight size={17} aria-hidden="true" /></button>
      </div>
    </>
  );
}
