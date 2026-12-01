import type { ReservationDraft, ReservationSubmission } from '../types/reservation.ts';

type NotificationPayload =
  | { kind: 'feedback'; name?: string; phone?: string; message: string }
  | ({ kind: 'reservation' } & ReservationDraft);

export async function sendNotification(payload: NotificationPayload): Promise<boolean> {
  try {
    const response = await fetch('/api/telegram', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(12_000),
    });
    if (!response.ok) return false;
    const result: unknown = await response.json();
    return Boolean(result && typeof result === 'object' && 'ok' in result && result.ok === true);
  } catch {
    return false;
  }
}

export async function submitReservation(draft: ReservationDraft): Promise<ReservationSubmission> {
  const sent = await sendNotification({ kind: 'reservation', ...draft });
  return { status: sent ? 'sent' : 'failed' };
}
