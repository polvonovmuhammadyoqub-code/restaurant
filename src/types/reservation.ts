export type ReservationHall = {
  id: string;
  name: string;
};

export type ReservationDraft = {
  name: string;
  phone: string;
  telegram?: string;
  guests: number;
  date: string;
  time: string;
  hallId: string;
  note: string;
};

export type ReservationErrors = Partial<Record<keyof ReservationDraft, string>>;

export type ReservationSubmission =
  | { status: 'sent'; reference?: string }
  | { status: 'failed'; reason?: 'unavailable' | 'rate_limited' | 'invalid_input' };
