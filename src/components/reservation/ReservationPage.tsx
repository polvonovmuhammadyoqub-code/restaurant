import { motion, useReducedMotion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { reservationConfig } from '../../config/reservation';
import { restaurant } from '../../config/restaurant';
import { nextReservationDate } from '../../lib/reservation';
import type { ReservationDraft } from '../../types/reservation';
import { ReservationCall } from './ReservationCall';
import { ReservationForm } from './ReservationForm';
import { ReservationReview } from './ReservationReview';
import './reservation.css';

export function ReservationPage() {
  const [draft, setDraft] = useState<ReservationDraft>(() => ({
    name: '',
    phone: '',
    guests: reservationConfig.initialGuests,
    date: nextReservationDate(),
    time: '',
    hallId: '',
    note: '',
  }));
  const [review, setReview] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const hasReviewed = useRef(false);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (!review && !hasReviewed.current) return;
    hasReviewed.current = true;
    heading.current?.scrollIntoView({ block: 'start', behavior: 'instant' });
    heading.current?.focus({ preventScroll: true });
  }, [review]);

  return (
    <section className="reserve-page" aria-labelledby="reservation-title">
      <header className="reserve-hero">
        <p>{restaurant.restaurantName}</p>
        <h1 id="reservation-title">Stol band qilish</h1>
      </header>
      <ReservationCall />
      <section className="reserve-stage" aria-labelledby="reservation-step">
        <ol className="reserve-progress" aria-label="Band qilish bosqichlari">
          <li aria-current={!review ? 'step' : undefined}>Tashrif ma’lumotlari</li>
          <li aria-current={review ? 'step' : undefined}>Tekshirish</li>
        </ol>
        <h2 ref={heading} id="reservation-step" tabIndex={-1}>
          {review ? 'So‘rovni tekshiring' : 'Tashrifingizni rejalashtiring'}
        </h2>
        <motion.div
          key={String(review)}
          className="reserve-panel"
          initial={reduceMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: .28, ease: [0.22, 1, 0.36, 1] }}
        >
          {review ? <ReservationReview draft={draft} onEdit={() => setReview(false)} /> :
            <ReservationForm draft={draft} onChange={setDraft} onReview={(next) => {
              setDraft(next);
              setReview(true);
            }} />}
        </motion.div>
      </section>
    </section>
  );
}
