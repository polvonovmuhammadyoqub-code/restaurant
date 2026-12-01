export type ReservationHall = {
  id: string;
  name: string;
};

export type ReservationDraft = {
  name: string;
  phone: string;
  guests: number;
  date: string;
  time: string;
  hallId: string;
  note: string;
};

export type ReservationErrors = Partial<Record<keyof ReservationDraft, string>>;

export type ReservationSubmission = {
  status: 'sent' | 'failed';
};
