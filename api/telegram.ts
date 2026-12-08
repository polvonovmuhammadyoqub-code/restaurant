import type { IncomingMessage, ServerResponse } from 'node:http';
import { createHash, randomBytes } from 'node:crypto';
import { isIP } from 'node:net';
import { reservationConfig } from '../src/config/reservation.ts';
import { normalizeOrderPhone } from '../src/lib/orderPhone.ts';
import { normalizeTelegram, reservationHall, restaurantTime, validateReservation } from '../src/lib/reservation.ts';

type TelegramRequest = IncomingMessage & { body?: unknown };
type TelegramEnvironment = {
  TELEGRAM_BOT_TOKEN?: string;
  TELEGRAM_CHAT_ID?: string;
};

type HandlerOptions = {
  send?: typeof fetch;
  env?: TelegramEnvironment;
  now?: () => number;
};

const bodyLimit = 16 * 1024;
const maxRequests = 5;
const rateWindow = 60_000;
const rateLimitCapacity = 1_000;
class LargeBodyError extends Error {}

function answer(response: ServerResponse, status: number, error?: string, reference?: string) {
  response.statusCode = status;
  response.setHeader('Content-Type', 'application/json; charset=utf-8');
  response.setHeader('Cache-Control', 'no-store');
  response.end(JSON.stringify(error ? { ok: false, error } : { ok: true, ...(reference && { reference, status: 'pending' }) }));
}

function validOrigin(request: TelegramRequest) {
  const { origin, host } = request.headers;
  if (!origin) return true;
  if (!host) return false;
  try {
    const url = new URL(origin);
    return (url.protocol === 'https:' || url.protocol === 'http:') && url.host === host.toLowerCase();
  } catch {
    return false;
  }
}

async function readJson(request: TelegramRequest): Promise<unknown> {
  if (Number(request.headers['content-length']) > bodyLimit) throw new LargeBodyError();
  const parsed = request.body;
  if (parsed !== undefined) {
    const body = typeof parsed === 'string' ? parsed : JSON.stringify(parsed);
    if (Buffer.byteLength(body) > bodyLimit) throw new LargeBodyError();
    return typeof parsed === 'string' ? JSON.parse(body) : parsed;
  }

  const chunks: Buffer[] = [];
  let bytes = 0;
  for await (const chunk of request.iterator({ destroyOnReturn: false })) {
    const part = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    bytes += part.byteLength;
    if (bytes > bodyLimit) {
      request.resume();
      throw new LargeBodyError();
    }
    chunks.push(part);
  }
  return JSON.parse(Buffer.concat(chunks).toString('utf8'));
}

function field(input: unknown, limit: number, optional = false) {
  if (input === undefined && optional) return '';
  if (typeof input !== 'string') return null;
  const text = input.replace(/\r\n?/gu, '\n').trim();
  return text.length <= limit ? text : null;
}

function messageFor(body: unknown, timestamp: number, currentFlow: boolean): string | null {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return null;
  const payload = body as Record<string, unknown>;
  const isFeedback = payload.kind === 'feedback';
  const name = field(payload.name, 100, isFeedback);
  const phoneField = field(payload.phone, 40, isFeedback || currentFlow);
  if (name === null || name.includes('\n') || phoneField === null) return null;
  const phone = phoneField && normalizeOrderPhone(phoneField);
  if (phone === null) return null;

  if (isFeedback) {
    const message = field(payload.message, 1_800);
    if (!message || message.length < 10) return null;
    return [
      '📝 Yangi fikr / shikoyat',
      name && `Ism: ${name}`,
      phone && `Telefon: ${phone}`,
      `Xabar:\n${message}`,
      'Manba: TAVRENO website',
    ].filter(Boolean).join('\n\n');
  }

  if (payload.kind !== 'reservation' || !name || (!currentFlow && !phone) || typeof payload.guests !== 'number') return null;
  const telegramField = field(payload.telegram, 40, true);
  const telegram = telegramField && normalizeTelegram(telegramField);
  if (telegram === null || (!currentFlow && telegram)) return null;
  const date = field(payload.date, 10);
  const time = field(payload.time, 5);
  const hallId = field(payload.hallId, 80, true);
  const note = field(payload.note, currentFlow ? 400 : 500, true);
  if (!date || !time || hallId === null || note === null) return null;

  const draft = { name, phone, telegram, guests: payload.guests, date, time, hallId, note };
  if (Object.keys(validateReservation(draft, restaurantTime(timestamp), currentFlow)).length > 0) return null;
  const hall = reservationHall(hallId);
  return [
    '📅 Yangi stol band qilish so‘rovi',
    `Ism: ${name}`,
    phone && `Telefon: ${phone}`,
    telegram && `Telegram: ${telegram}`,
    `Sana: ${date}`,
    `Vaqt: ${time}${reservationConfig.scheduleConfirmed ? '' : currentFlow ? ' (tasdiqlanishi kerak)' : ' (namuna jadval)'}`,
    `Mehmonlar soni: ${draft.guests}`,
    hall && `Zal: ${hall.name}${currentFlow ? ` (${hall.id})` : ''}`,
    note && `Izoh: ${note}`,
    'Manba: TAVRENO website',
  ].filter(Boolean).join('\n');
}

function caller(request: TelegramRequest) {
  const forwarded = request.headers['x-vercel-forwarded-for'];
  return typeof forwarded === 'string' && isIP(forwarded) ? forwarded : request.socket.remoteAddress ?? 'unknown';
}

export function createTelegramHandler({ send = fetch, env = process.env, now = Date.now }: HandlerOptions = {}) {
  const rates = new Map<string, { count: number; expires: number }>();
  const requests = new Map<string, { fingerprint: string; expires: number; pending: Promise<boolean>; reference: string }>();
  const requestLifetime = 24 * 60 * 60_000;

  async function deliver(token: string, chat: string, message: string) {
    try {
      const result = await send(`https://api.telegram.org/bot${token}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chat_id: chat, text: message, link_preview_options: { is_disabled: true } }),
        redirect: 'error',
        signal: AbortSignal.timeout(8_000),
      });
      return result.ok && (await result.json())?.ok === true;
    } catch {
      return false;
    }
  }

  function rateAllowed(key: string, timestamp: number) {
    const previous = rates.get(key);
    if (previous && previous.expires > timestamp) {
      if (previous.count >= maxRequests) return false;
      previous.count++;
      return true;
    }

    if (rates.size >= rateLimitCapacity) {
      for (const [address, entry] of rates) {
        if (entry.expires <= timestamp) rates.delete(address);
      }
    }
    if (rates.size >= rateLimitCapacity) return false;
    rates.set(key, { count: 1, expires: timestamp + rateWindow });
    return true;
  }

  return async function telegram(request: TelegramRequest, response: ServerResponse) {
    if (request.method !== 'POST') {
      response.setHeader('Allow', 'POST');
      answer(response, 405, 'method_not_allowed');
      return;
    }

    if (!validOrigin(request)) {
      answer(response, 403, 'forbidden_origin');
      return;
    }

    const contentType = request.headers['content-type']?.split(';')[0]?.trim().toLowerCase();
    if (contentType !== 'application/json') {
      answer(response, 415, 'unsupported_media_type');
      return;
    }

    const timestamp = now();
    let message: string | null;
    let key: string | undefined;
    let reservation: boolean;
    try {
      const body = await readJson(request);
      reservation = Boolean(body && typeof body === 'object' && 'kind' in body && body.kind === 'reservation');
      const incoming = request.headers['idempotency-key'];
      if (reservation && incoming !== undefined) {
        if (typeof incoming !== 'string' || !/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/iu.test(incoming)) {
          answer(response, 400, 'invalid_input');
          return;
        }
        key = incoming.toLowerCase();
      }
      message = messageFor(body, timestamp, Boolean(key));
    } catch (error) {
      if (error instanceof LargeBodyError) answer(response, 413, 'payload_too_large');
      else answer(response, 400, 'invalid_input');
      return;
    }
    if (!message) {
      answer(response, 400, 'invalid_input');
      return;
    }

    const token = env.TELEGRAM_BOT_TOKEN?.trim();
    const chat = env.TELEGRAM_CHAT_ID?.trim();
    if (!token || !/^\d+:[A-Za-z0-9_-]+$/u.test(token) || !chat || !/^-?[1-9]\d{0,19}$/u.test(chat)) {
      answer(response, 503, 'unavailable');
      return;
    }

    const fingerprint = createHash('sha256').update(message).digest('hex');
    if (key) {
      const prior = requests.get(key);
      if (prior && prior.expires > timestamp) {
        if (prior.fingerprint !== fingerprint) answer(response, 409, 'request_conflict');
        else if (await prior.pending) answer(response, 200, undefined, prior.reference);
        else answer(response, 502, 'delivery_failed');
        return;
      }
    }
    if (!rateAllowed(caller(request), timestamp)) {
      response.setHeader('Retry-After', '60');
      answer(response, 429, 'rate_limited');
      return;
    }

    if (!reservation) {
      if (await deliver(token, chat, message)) answer(response, 200);
      else answer(response, 502, 'delivery_failed');
      return;
    }

    // The private Telegram chat is the existing reservation inbox and system of record.
    const reference = key
      ? `TV-${createHash('sha256').update(key).digest('hex').slice(0, 16).toUpperCase()}`
      : `TV-${randomBytes(8).toString('hex').toUpperCase()}`;
    if (requests.size >= rateLimitCapacity) {
      for (const [id, entry] of requests) {
        if (entry.expires <= timestamp) requests.delete(id);
      }
    }
    if (key && requests.size >= rateLimitCapacity && !requests.has(key)) {
      answer(response, 503, 'unavailable');
      return;
    }
    const pending = deliver(token, chat, `${message}\nHolat: Tasdiqlash kutilmoqda\nSo‘rov raqami: ${reference}`);
    if (key) requests.set(key, { fingerprint, expires: timestamp + requestLifetime, pending, reference });
    if (await pending) {
      answer(response, 200, undefined, key ? reference : undefined);
    } else {
      if (key) requests.delete(key);
      answer(response, 502, 'delivery_failed');
    }
  };
}

export default createTelegramHandler();
