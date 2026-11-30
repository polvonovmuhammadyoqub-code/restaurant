import { reservationConfig } from '../config/reservation.ts';
import type { ReservationDraft, ReservationErrors, ReservationSubmission } from '../types/reservation.ts';
import { normalizeOrderPhone } from './orderPhone.ts';

function twoDigits(value: number): string {
  return String(value).padStart(2, '0');
}

export function localDateString(date = new Date()): string {
  const year = String(date.getFullYear()).padStart(4, '0');
  return `${year}-${twoDigits(date.getMonth() + 1)}-${twoDigits(date.getDate())}`;
}

export function nextReservationDate(now = new Date()): string {
  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);
  return localDateString(tomorrow);
}

function validDate(date: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/u.test(date)
    && localDateString(new Date(`${date}T12:00:00`)) === date;
}

function clockMinutes(time: string): number {
  if (!/^(?:[01]\d|2[0-3]):[0-5]\d$/u.test(time)) return NaN;
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
}

export function getReservationSlots(date: string, now = new Date()): string[] {
  if (!validDate(date) || date < localDateString(now)) return [];

  const start = clockMinutes(reservationConfig.openingTime);
  const end = clockMinutes(reservationConfig.closingTime);
  const step = reservationConfig.slotIntervalMinutes;
  if (!Number.isInteger(step) || step < 1) return [];

  const slots: string[] = [];
  for (let minutes = start; minutes < end; minutes += step) {
    const time = `${twoDigits(Math.floor(minutes / 60))}:${twoDigits(minutes % 60)}`;
    const slot = new Date(`${date}T${time}:00`);
    const actualTime = `${twoDigits(slot.getHours())}:${twoDigits(slot.getMinutes())}`;
    if (slot > now && time === actualTime) slots.push(time);
  }
  return slots;
}

export function validateReservation(draft: ReservationDraft, now = new Date()): ReservationErrors {
  const errors: ReservationErrors = {};
  const { minGuests, maxGuests, halls } = reservationConfig;

  if (!draft.name.trim()) errors.name = 'Ismingizni kiriting.';
  if (!normalizeOrderPhone(draft.phone)) errors.phone = 'Telefon raqamingizni to‘liq kiriting.';
  if (!Number.isInteger(draft.guests) || draft.guests < minGuests || draft.guests > maxGuests) {
    errors.guests = `Mehmonlar soni ${minGuests} dan ${maxGuests} gacha bo‘lishi kerak.`;
  }

  if (!validDate(draft.date)) {
    errors.date = 'Sanani tanlang.';
  } else if (draft.date < localDateString(now)) {
    errors.date = 'O‘tgan sanani tanlab bo‘lmaydi.';
  }

  if (!draft.time) {
    errors.time = 'Vaqtni tanlang.';
  } else if (!errors.date && !getReservationSlots(draft.date, now).includes(draft.time)) {
    errors.time = 'Ro‘yxatdagi vaqtni tanlang.';
  }
  if (draft.hallId && !halls.some(({ id }) => id === draft.hallId)) {
    errors.hallId = 'Ro‘yxatdagi zalni tanlang.';
  }

  return errors;
}

export const submitReservation: (draft: ReservationDraft) => Promise<ReservationSubmission> = async () => ({
  status: 'unavailable',
});
