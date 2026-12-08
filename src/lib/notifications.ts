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
      return result && typeof result === 'object' && 'ok' in result && result.ok === true ? 'sent' : 'failed';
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

export async function submitReservation(draft: ReservationDraft, key?: string): Promise<ReservationSubmission> {
  if (!key) {
    const status = await sendNotificationWithStatus({ kind: 'reservation', ...draft });
    return { status: status === 'sent' ? 'sent' : 'failed' };
  }

  try {
    const response = await fetch('/api/telegram', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Idempotency-Key': key },
      body: JSON.stringify({ kind: 'reservation', ...draft }),
      signal: AbortSignal.timeout(12_000),
    });
    const result = await response.json();
    if (response.ok && result.ok === true && result.status === 'pending' && /^TV-[A-F0-9]{16}$/u.test(result.reference)) {
      return { status: 'sent', reference: result.reference };
    }
    if (result.error === 'unavailable' || result.error === 'rate_limited' || result.error === 'invalid_input') {
      return { status: 'failed', reason: result.error };
    }
  } catch {
    // The caller can retry the same request without discarding the draft.
  }
  return { status: 'failed' };
}
