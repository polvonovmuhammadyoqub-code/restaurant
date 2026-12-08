import type { ReservationHall } from '../types/reservation.ts';

export const reservationConfig: {
  minGuests: number;
  maxGuests: number;
  initialGuests: number;
  openingTime: string;
  closingTime: string;
  slotIntervalMinutes: number;
  scheduleConfirmed: boolean;
  halls: readonly ReservationHall[];
} = {
  // Preview settings for the form. Confirm the actual schedule and limits with the restaurant.
  minGuests: 1,
  maxGuests: 12,
  initialGuests: 2,
  openingTime: '12:00',
  closingTime: '14:00',
  slotIntervalMinutes: 30,
  scheduleConfirmed: false,
  halls: [
    { id: 'MAIN_HALL', name: 'Asosiy zal' },
    { id: 'VIP_ROOM', name: 'VIP xona' },
    { id: 'BANQUET_HALL', name: 'Banket zali' },
  ],
};
