import type { IncomingMessage, ServerResponse } from 'node:http';
import { isIP } from 'node:net';
import { reservationConfig } from '../src/config/reservation.ts';
import { normalizeOrderPhone } from '../src/lib/orderPhone.ts';
import { validateReservation } from '../src/lib/reservation.ts';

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
const reservationClock = new Intl.DateTimeFormat('en-US', {
  timeZone: 'Asia/Tashkent',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
});

class LargeBodyError extends Error {}

function answer(response: ServerResponse, status: number, error?: string) {
  response.statusCode = status;
  response.setHeader('Content-Type', 'application/json; charset=utf-8');
  response.setHeader('Cache-Control', 'no-store');
  response.end(JSON.stringify(error ? { ok: false, error } : { ok: true }));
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

function restaurantTime(timestamp: number) {
  const parts = Object.fromEntries(reservationClock.formatToParts(timestamp).map(({ type, value }) => [type, Number(value)]));
  // Use the restaurant's wall time with the same local-date rules as the form.
  return new Date(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute, parts.second);
}

function messageFor(body: unknown, timestamp: number): string | null {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return null;
  const payload = body as Record<string, unknown>;
  const isFeedback = payload.kind === 'feedback';
  const name = field(payload.name, 100, isFeedback);
  const phoneField = field(payload.phone, 40, isFeedback);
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

  if (payload.kind !== 'reservation' || !name || !phone || typeof payload.guests !== 'number') return null;
  const date = field(payload.date, 10);
  const time = field(payload.time, 5);
  const hallId = field(payload.hallId, 80, true);
  const note = field(payload.note, 500, true);
  if (!date || !time || hallId === null || note === null) return null;

  const draft = { name, phone, guests: payload.guests, date, time, hallId, note };
  if (Object.keys(validateReservation(draft, restaurantTime(timestamp))).length > 0) return null;
  const hall = reservationConfig.halls.find(({ id }) => id === hallId);
  return [
    '📅 Yangi stol band qilish so‘rovi',
    `Ism: ${name}`,
    `Telefon: ${phone}`,
    `Sana: ${date}`,
    `Vaqt: ${time}${reservationConfig.scheduleConfirmed ? '' : ' (namuna jadval)'}`,
    `Mehmonlar soni: ${draft.guests}`,
    hall && `Zal: ${hall.name}`,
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
    try {
      message = messageFor(await readJson(request), timestamp);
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

    if (!rateAllowed(caller(request), timestamp)) {
      response.setHeader('Retry-After', '60');
      answer(response, 429, 'rate_limited');
      return;
    }

    try {
      const result = await send(`https://api.telegram.org/bot${token}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chat_id: chat, text: message, link_preview_options: { is_disabled: true } }),
        redirect: 'error',
        signal: AbortSignal.timeout(8_000),
      });
      if (result.ok && (await result.json())?.ok === true) {
        answer(response, 200);
        return;
      }
    } catch {
      // Telegram failures and request details stay server-side.
    }
    answer(response, 502, 'delivery_failed');
  };
}

export default createTelegramHandler();
