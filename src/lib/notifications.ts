import type { ReservationDraft, ReservationSubmission } from '../types/reservation.ts';

type NotificationPayload =
  | { kind: 'feedback'; name?: string; phone?: string; message: string }
  | ({ kind: 'reservation' } & ReservationDraft);

export type NotificationStatus = 'sent' | 'unavailable' | 'failed';

export async function sendNotificationWithStatus(payload: NotificationPayload): Promise<NotificationStatus> {
  try {
    const response = await fetch('/api/telegram', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(12_000),
    });

    let result: unknown;
    try {
      result = await response.json();
    } catch {
      result = null;
    }

    if (response.ok) {
      return Boolean(result && typeof result === 'object' && 'ok' in result && result.ok === true) ? 'sent' : 'failed';
    }

    if (
      response.status === 503
      && result
      && typeof result === 'object'
      && 'error' in result
      && result.error === 'unavailable'
    ) {
      return 'unavailable';
    }

    return 'failed';
  } catch {
    return 'failed';
  }
}

export async function sendNotification(payload: NotificationPayload): Promise<boolean> {
  return (await sendNotificationWithStatus(payload)) === 'sent';
}

export async function submitReservation(draft: ReservationDraft): Promise<ReservationSubmission> {
  const status = await sendNotificationWithStatus({ kind: 'reservation', ...draft });
  return { status: status === 'sent' ? 'sent' : 'failed' };
}
