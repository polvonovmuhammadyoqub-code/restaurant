import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { once } from 'node:events';
import { test } from 'node:test';
import { createTelegramHandler } from '../api/telegram.ts';

const env = { TELEGRAM_BOT_TOKEN: '12345:mock-test-token', TELEGRAM_CHAT_ID: '23456789' };
const requestTime = Date.parse('2026-11-29T19:05:00Z');
const feedback = { kind: 'feedback', name: '  Test mehmon  ', phone: '90 123 45 67', message: '  Yaxshi xizmat <b>ekan</b>.  ' };
const reservation = {
  kind: 'reservation',
  name: 'Test mehmon',
  phone: '90 123 45 67',
  date: '2026-11-30',
  time: '12:00',
  guests: 2,
  hallId: '',
  note: 'Deraza yonida stol',
};

async function withServer(
  handler: ReturnType<typeof createTelegramHandler>,
  run: (url: string) => Promise<void>,
) {
  const server = createServer(handler);
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  try {
    const address = server.address();
    assert.ok(address && typeof address === 'object');
    await run(`http://127.0.0.1:${address.port}/api/telegram`);
  } finally {
    await new Promise<void>((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
  }
}

function post(url: string, input: unknown, headers?: Record<string, string>) {
  return fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: new URL(url).origin, ...headers },
    body: JSON.stringify(input),
  });
}

test('delivers trimmed feedback as plain text and returns only a success flag', async () => {
  let sent = 0;
  const send: typeof fetch = async (url, options) => {
    sent++;
    assert.equal(String(url), `https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`);
    assert.equal(options?.method, 'POST');
    const payload = JSON.parse(String(options?.body));
    assert.equal(payload.chat_id, env.TELEGRAM_CHAT_ID);
    assert.equal(payload.parse_mode, undefined);
    assert.match(payload.text, /Ism: Test mehmon/u);
    assert.match(payload.text, /Telefon: \+998901234567/u);
    assert.match(payload.text, /Xabar:\nYaxshi xizmat <b>ekan<\/b>\./u);
    return Response.json({ ok: true, result: { internal_field: 'upstream details' } });
  };
  await withServer(createTelegramHandler({ send, env, now: () => requestTime }), async (url) => {
    const result = await post(url, feedback);
    assert.equal(result.status, 200);
    assert.deepEqual(await result.json(), { ok: true });
  });
  assert.equal(sent, 1);
});

test('rejects missing or short feedback and an invalid optional phone', async () => {
  const send: typeof fetch = async () => assert.fail('Invalid input must never call Telegram.');
  await withServer(createTelegramHandler({ env, send }), async (url) => {
    for (const input of [{ kind: 'feedback' }, { ...feedback, message: '  ' }, { ...feedback, message: 'short' },
      { ...feedback, message: 'a'.repeat(1801) }, { ...feedback, phone: '+44 1234567890' }]) {
      const result = await post(url, input);
      assert.equal(result.status, 400);
      assert.deepEqual(await result.json(), { ok: false, error: 'invalid_input' });
    }
  });
});

test('accepts anonymous feedback with a Vercel-parsed body', async () => {
  const send: typeof fetch = async (_url, options) => {
    const { text } = JSON.parse(String(options?.body));
    assert.match(text, /Xabar:\nMenyu haqida fikr\./u);
    assert.doesNotMatch(text, /Ism:|Telefon:/u);
    return Response.json({ ok: true });
  };
  const handler = createTelegramHandler({ send, env });
  await withServer(async (request, response) => {
    request.body = { kind: 'feedback', message: 'Menyu haqida fikr.' };
    await handler(request, response);
  }, async (url) => {
    const result = await post(url, {});
    assert.equal(result.status, 200);
  });
});

test('validates a reservation against the restaurant clock and omits absent hall data', async () => {
  let sent = 0;
  const send: typeof fetch = async (_url, options) => {
    sent++;
    const { text } = JSON.parse(String(options?.body));
    assert.match(text, /Yangi stol band qilish so‘rovi/u);
    assert.match(text, /Sana: 2026-11-30\nVaqt: 12:00 \(namuna jadval\)\nMehmonlar soni: 2/u);
    assert.match(text, /Izoh: Deraza yonida stol/u);
    assert.doesNotMatch(text, /Zal:/u);
    return Response.json({ ok: true });
  };
  const handler = createTelegramHandler({ send, env, now: () => requestTime });
  await withServer(handler, async (url) => {
    for (const input of [{ ...reservation, time: '17:30' }, { ...reservation, date: '2026-11-29' },
      { ...reservation, guests: 0 }, { ...reservation, hallId: 'unconfigured' }]) {
      const invalid = await post(url, input);
      assert.equal(invalid.status, 400);
    }
    const result = await post(url, reservation);
    assert.equal(result.status, 200);
    assert.deepEqual(await result.json(), { ok: true });
  });
  assert.equal(sent, 1);
});

test('hides upstream HTTP, Telegram JSON and network failure details', async () => {
  const failures: (typeof fetch)[] = [
    async () => Response.json({ ok: false, description: 'internal http error' }, { status: 403 }),
    async () => Response.json({ ok: false, description: 'internal telegram error' }),
    async () => { throw new Error('internal network error'); },
  ];
  for (const send of failures) {
    await withServer(createTelegramHandler({ send, env }), async (url) => {
      const result = await post(url, feedback);
      assert.equal(result.status, 502);
      assert.deepEqual(await result.json(), { ok: false, error: 'delivery_failed' });
    });
  }
});

test('rejects missing configuration, unsupported methods, cross-origin requests and oversized bodies', async () => {
  const send: typeof fetch = async () => assert.fail('Invalid requests must never call Telegram.');
  await withServer(createTelegramHandler({ send, env: {} }), async (url) => {
    const method = await fetch(url);
    assert.equal(method.status, 405);
    assert.equal(method.headers.get('Allow'), 'POST');
    assert.deepEqual(await method.json(), { ok: false, error: 'method_not_allowed' });
    assert.equal((await post(url, feedback, { Origin: 'https://elsewhere.example' })).status, 403);
    assert.equal((await post(url, feedback, { 'Content-Type': 'text/plain' })).status, 415);
    assert.equal((await post(url, { ...feedback, message: 'x'.repeat(20_000) })).status, 413);
    const unavailable = await post(url, feedback);
    assert.equal(unavailable.status, 503);
    assert.deepEqual(await unavailable.json(), { ok: false, error: 'unavailable' });
  });
});

test('limits repeated sends from the same caller and resets the window', async () => {
  let time = requestTime;
  let sent = 0;
  const send: typeof fetch = async () => {
    sent++;
    return Response.json({ ok: true });
  };
  await withServer(createTelegramHandler({ send, env, now: () => time }), async (url) => {
    for (let index = 0; index < 5; index++) assert.equal((await post(url, feedback)).status, 200);
    const blocked = await post(url, feedback);
    assert.equal(blocked.status, 429);
    assert.equal(blocked.headers.get('Retry-After'), '60');
    assert.deepEqual(await blocked.json(), { ok: false, error: 'rate_limited' });
    time += 60_000;
    assert.equal((await post(url, feedback)).status, 200);
  });
  assert.equal(sent, 6);
});

test('records new room requests in the private inbox with a pending reference and normalized contacts', async () => {
  const messages: string[] = [];
  const send: typeof fetch = async (_url, options) => {
    messages.push(JSON.parse(String(options?.body)).text);
    return Response.json({ ok: true, result: { message_id: 10 } });
  };
  const handler = createTelegramHandler({ send, env, now: () => requestTime });
  await withServer(handler, async (url) => {
    for (const [index, contact] of [
      { phone: '+998 90 123 45 67', telegram: '' },
      { phone: '', telegram: ' @Guest_Test ' },
      { phone: '90 123 45 67', telegram: 'Guest_Test' },
    ].entries()) {
      const headers = { 'Idempotency-Key': `ab12ab34-1122-3344-5566-11223344556${index}` };
      const payload = { ...reservation, hallId: 'VIP_ROOM', time: '19:15', ...contact };
      const [first, replay] = await Promise.all([post(url, payload, headers), post(url, payload, headers)]);
      assert.equal(first.status, 200);
      assert.equal(replay.status, 200);
      const result = await first.json();
      assert.deepEqual(await replay.json(), result);
      assert.match(result.reference, /^TV-[A-F0-9]{16}$/u);
      assert.equal(result.status, 'pending');
      assert.equal(result.phone, undefined);
      assert.match(messages[index], /Zal: VIP xona/u);
      assert.match(messages[index], /Holat: Tasdiqlash kutilmoqda/u);
      assert.ok(messages[index].includes(result.reference));
      assert.equal(messages[index].includes('Telefon: +998901234567'), Boolean(contact.phone));
      assert.equal(messages[index].includes('Telegram: @guest_test'), Boolean(contact.telegram));
      assert.equal((await post(url, { ...payload, guests: 3 }, headers)).status, 409);
    }
    const headers = { 'Idempotency-Key': 'ab12ab34-1122-3344-5566-112233445569' };
    for (const fields of [
      { phone: '' }, { telegram: 'https://t.me/example' }, { phone: '000', telegram: 'good_name' },
      { hallId: 'unrecognized' }, { hallId: '' }, { time: '29:10' },
    ]) {
      assert.equal((await post(url, { ...reservation, hallId: 'MAIN_HALL', ...fields }, headers)).status, 400);
    }
    assert.equal(messages.length, 3);
  });
});
