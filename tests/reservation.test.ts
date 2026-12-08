import assert from 'node:assert/strict';
import { test } from 'node:test';
import { reservationConfig } from '../src/config/reservation.ts';
import { submitReservation } from '../src/lib/notifications.ts';
import {
  getReservationSlots,
  localDateString,
  nextReservationDate,
  validateReservation,
} from '../src/lib/reservation.ts';
import type { ReservationDraft } from '../src/types/reservation.ts';

const now = new Date(2026, 11, 31, 12, 30);
const draft: ReservationDraft = {
  name: 'Sinov',
  phone: '+998 (90) 123 45 67',
  guests: 2,
  date: '2027-01-01',
  time: '12:00',
  hallId: '',
  note: '',
};

test('constructs dates using the local calendar and handles year rollover', () => {
  assert.equal(localDateString(new Date(2026, 11, 31, 23, 30)), '2026-12-31');
  assert.equal(nextReservationDate(now), '2027-01-01');
});

test('offers future start times within the configured window and excludes elapsed times', () => {
  assert.deepEqual(getReservationSlots('2027-01-01', now), ['12:00', '12:30', '13:00', '13:30']);
  assert.deepEqual(getReservationSlots('2026-12-31', now), ['13:00', '13:30']);
  assert.deepEqual(getReservationSlots('2026-12-31', new Date(2026, 11, 31, 14)), []);
  assert.deepEqual(getReservationSlots('2026-12-30', now), []);
  assert.deepEqual(getReservationSlots('2027-02-30', now), []);
});

test('validates identity, guest count, date, slot, and optional configured hall', () => {
  assert.deepEqual(validateReservation(draft, now), {});
  const invalid = validateReservation({
    ...draft, name: '  ', phone: '+998 00000', guests: reservationConfig.maxGuests + 1,
    date: '2026-12-30', time: '', hallId: 'unknown-hall',
  }, now);
  assert.deepEqual(Object.keys(invalid), ['name', 'phone', 'guests', 'date', 'time', 'hallId']);
  assert.ok(validateReservation({ ...draft, guests: 0.5 }, now).guests);
  assert.ok(validateReservation({ ...draft, date: '2027-02-29' }, now).date);
  assert.ok(validateReservation({ ...draft, date: '2026-12-31', time: '12:30' }, now).time);
  assert.ok(validateReservation({ ...draft, time: '14:00' }, now).time);
});

test('submits the reviewed request and requires the server acknowledgement', async (t) => {
  t.mock.method(globalThis, 'fetch', async (path: string, request: RequestInit) => {
    assert.equal(path, '/api/telegram');
    assert.equal(request.method, 'POST');
    assert.deepEqual(JSON.parse(String(request.body)), { kind: 'reservation', ...draft });
    return Response.json({ ok: true });
  });
  assert.deepEqual(await submitReservation(draft), { status: 'sent' });
});

test('reports a failed request when the server does not acknowledge it', async (t) => {
  const attempted = t.mock.method(globalThis, 'fetch', async () => Response.json({ ok: false }, { status: 503 }));
  assert.deepEqual(await submitReservation(draft), { status: 'failed' });
  attempted.mock.mockImplementation(async () => new Response('<html></html>'));
  assert.deepEqual(await submitReservation(draft), { status: 'failed' });
  attempted.mock.mockImplementation(async () => { throw new Error('Network disconnected'); });
  assert.deepEqual(await submitReservation(draft), { status: 'failed' });
});

test('validates room requests and accepts either contact when the schedule is unconfirmed', () => {
  const visit = { ...draft, hallId: 'BANQUET_HALL', time: '19:30' };
  assert.deepEqual(validateReservation({ ...visit, phone: '', telegram: ' @Tavreno_Guest ' }, now, true), {});
  assert.deepEqual(validateReservation({ ...visit, telegram: 'guest_test' }, now, true), {});
  assert.deepEqual(validateReservation(visit, now, true), {});
  assert.ok(validateReservation({ ...visit, phone: '' }, now, true).telegram);
  assert.ok(validateReservation({ ...visit, hallId: '' }, now, true).hallId);
  assert.ok(validateReservation({ ...visit, telegram: 'bad username' }, now, true).telegram);
  assert.ok(validateReservation({ ...visit, date: '2026-12-31', time: '12:00' }, now, true).time);
});

test('uses a stable idempotency key and requires a pending reference for new requests', async (t) => {
  const key = 'ab12ab34-1122-3344-5566-112233445566';
  const mocked = t.mock.method(globalThis, 'fetch', async (_path, options: RequestInit) => {
    assert.equal(new Headers(options.headers).get('Idempotency-Key'), key);
    return Response.json({ ok: true, reference: 'TV-ABCDEFFEDCBA0000', status: 'pending' });
  });
  assert.deepEqual(await submitReservation(draft, key), { status: 'sent', reference: 'TV-ABCDEFFEDCBA0000' });
  mocked.mock.mockImplementation(async () => Response.json({ ok: true }));
  assert.deepEqual(await submitReservation(draft, key), { status: 'failed' });
});
