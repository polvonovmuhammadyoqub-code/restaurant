/* global process, console, document, innerWidth, innerHeight, visualViewport, Event, Response, URL */
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { chromium, webkit } from 'playwright-core';
import { preview } from 'vite';
import { createTelegramHandler } from '../api/telegram.ts';

const matrix = [320, 360, 375, 390, 393, 414, 430, 768, 1024, 1440];
const browserName = process.env.TAVRENO_BROWSER ?? 'chromium';
assert.ok(browserName === 'chromium' || browserName === 'webkit');
const captures = process.env.TAVRENO_SCREENSHOTS;
if (captures) await mkdir(captures, { recursive: true });

const notifications = [];
const handler = createTelegramHandler({
  env: { TELEGRAM_BOT_TOKEN: '12345:mock-test-token', TELEGRAM_CHAT_ID: '23456789' },
  async send(_url, options) {
    notifications.push(JSON.parse(String(options.body)).text);
    return Response.json({ ok: true, result: { message_id: notifications.length } });
  },
});
const server = await preview({
  plugins: [{
    name: 'tavreno-qa-with-mocked-telegram',
    configurePreviewServer(server) { server.middlewares.use('/api/telegram', handler); },
  }],
  preview: { host: '127.0.0.1', port: 4211, strictPort: true },
});
const start = 'http://127.0.0.1:4211';
let browser;

async function shot(page, filename, locator) {
  if (!captures) return;
  const path = resolve(captures, filename + '.png');
  if (locator) await locator.screenshot({ path });
  else await page.screenshot({ path });
}

async function checkWidth(page, width, path, errors) {
  const metrics = await page.evaluate(() => [innerWidth, document.documentElement.scrollWidth, document.body.scrollWidth]);
  if (metrics[1] > metrics[0] + 1 || metrics[2] > metrics[0] + 1) {
    const outside = await page.evaluate(() => {
      const range = document.createRange();
      return Array.from(document.querySelectorAll('main *, .header *, .site-footer *')).flatMap((element) => {
        if (element.closest('.menu-motion-track, .menu-filters')) return [];
        range.selectNodeContents(element);
        const box = range.getBoundingClientRect();
        return box.right > innerWidth + 1 && box.width > 0
          ? [`${element.tagName}.${element.getAttribute('class') ?? ''}=${Math.round(box.right)}`] : [];
      }).slice(-12);
    });
    assert.fail(`${browserName} ${width} ${path}: ${metrics}; ${outside.join(', ')}`);
  }
  assert.deepEqual(errors, [], `${browserName} ${width} ${path}`);
}

async function go(page, path) {
  assert.equal((await page.goto(start + path)).status(), 200);
  await page.locator('main h1').waitFor();
}
async function lang(page, language) {
  await page.locator('.language-select select').selectOption(language);
  assert.equal(await page.locator('html').getAttribute('lang'), language === 'uz' ? 'uz-Latn' : language);
}

try {
  browser = await (browserName === 'webkit' ? webkit : chromium).launch({
    ...(process.env.TAVRENO_CHROME && browserName === 'chromium' && { executablePath: process.env.TAVRENO_CHROME }),
  });
  for (const width of matrix) {
    const page = await browser.newPage({ viewport: { width, height: width > 700 ? 900 : 844 },
      deviceScaleFactor: 1, reducedMotion: 'reduce', hasTouch: width <= 700, isMobile: width <= 700 });
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
    page.on('response', (response) => {
      if (response.status() >= 400 && response.url().startsWith(start)) errors.push(`${response.status()} ${response.url()}`);
    });
    // Preserve the bundled menu videos. The pre-existing homepage stock URLs are out of scope.
    await page.route(/https:\/\/www\.pexels\.com\//u, (route) => route.abort());
    await go(page, '/');
    await lang(page, 'ru');
    assert.equal(await page.locator('#room-gallery-title').textContent(), 'Атмосфера ресторана');
    await checkWidth(page, width, '/', errors);
    await lang(page, 'en');
    assert.equal(await page.locator('.room-gallery-card').count(), 3);
    assert.equal(await page.locator('.room-gallery-card .room-visual').count(), 3);
    if (width === 390 || width === 1440) {
      await lang(page, 'uz');
      await shot(page, width === 390 ? 'mobile-home' : 'desktop-home');
      if (width === 390) await shot(page, 'gallery', page.locator('.room-gallery'));
      await lang(page, 'en');
    }
    if (width === 390) {
      await page.getByRole('button', { name: 'Open image: VIP room' }).click();
      await page.getByRole('dialog').getByRole('button', { name: 'Next image' }).click();
      assert.equal(await page.locator('#room-dialog-title').textContent(), 'Main dining hall');
      await page.keyboard.press('Escape');
      assert.equal(await page.getByRole('dialog').count(), 0);
    }
    for (const [index, room] of ['VIP_ROOM', 'MAIN_HALL', 'BANQUET_HALL'].entries()) {
      await page.locator('.room-gallery-card').nth(index).getByRole('link', { name: 'Book', exact: true }).click();
      await page.locator(`input[name=room][value=${room}]:checked`).waitFor({ state: 'attached' });
      assert.equal(new URL(page.url()).searchParams.get('room'), room);
      await checkWidth(page, width, '/reservation preselection', errors);
      if (index < 2) await go(page, '/');
    }

    await page.locator('#reservation-name').fill('Demo Guest');
    await page.locator('#reservation-time').fill('19:15');
    const selectedDate = await page.locator('#reservation-date').inputValue();
    const key = page.locator('#reservation-date');
    const count = page.locator('.reserve-counter');
    const dateBox = await key.boundingBox();
    const countBox = await count.boundingBox();
    assert.ok(dateBox && countBox && (dateBox.y + dateBox.height <= countBox.y || dateBox.x + dateBox.width <= countBox.x));
    assert.equal((await count.getByRole('button').first().boundingBox()).width >= 44, true);
    await lang(page, 'ru');
    assert.equal(await page.locator('#reservation-name').inputValue(), 'Demo Guest');
    assert.equal(await page.locator('#reservation-date').inputValue(), selectedDate);
    assert.equal(await page.locator('#reservation-time').inputValue(), '19:15');
    await checkWidth(page, width, '/reservation Russian', errors);
    await lang(page, 'en');

    if (width === 390) {
      await lang(page, 'uz');
      await shot(page, 'reservation-room', page.locator('.reserve-room-field'));
      await shot(page, 'reservation-contact', page.locator('.reserve-contact'));
      await lang(page, 'en');
      await page.locator('#reservation-name').focus();
      await page.evaluate(() => {
        Object.defineProperty(visualViewport, 'height', { value: innerHeight - 280, configurable: true });
        visualViewport.dispatchEvent(new Event('resize'));
      });
      assert.equal(await page.locator('.mobile-nav').isVisible(), false);
      await page.locator('#reservation-name').blur();
      await page.evaluate(() => {
        Reflect.deleteProperty(visualViewport, 'height');
        visualViewport.dispatchEvent(new Event('resize'));
      });
      assert.equal(await page.locator('.mobile-nav').isVisible(), true);
      const form = page.locator('.reserve-form');
      const review = form.getByRole('button', { name: 'Review details' });
      await review.click();
      await page.getByText('Enter a phone number or Telegram username.', { exact: true }).first().waitFor();
      await page.locator('#reservation-telegram').fill('invalid url');
      await review.click();
      await page.getByText('Enter your Telegram username in @username format.', { exact: true }).waitFor();
      const details = [
        { phone: '+998901234567', telegram: '' },
        { phone: '', telegram: '@SampleGuest' },
        { phone: '+998901234567', telegram: '@SampleGuest' },
      ];
      const initial = notifications.length;
      for (const [index, detail] of details.entries()) {
        if (index) {
          await go(page, '/reservation?room=BANQUET_HALL');
          await page.locator('#reservation-name').fill('Demo Guest');
          await page.locator('#reservation-time').fill('19:15');
        }
        await page.locator('#reservation-phone').fill(detail.phone);
        await page.locator('#reservation-telegram').fill(detail.telegram);
        await review.click();
        const send = page.getByRole('button', { name: 'Send reservation request', exact: true });
        await send.click();
        await page.getByRole('heading', { name: 'Your reservation request was received!' }).waitFor();
        const message = notifications[initial + index];
        assert.match(message, /BANQUET_HALL/u);
        assert.equal(message.includes('Telefon: +998901234567'), Boolean(detail.phone));
        assert.equal(message.includes('Telegram: @sampleguest'), Boolean(detail.telegram));
        assert.match(await page.locator('.reserve-reference strong').textContent(), /^TV-[0-9A-F]{16}$/u);
        assert.equal(notifications.length, initial + index + 1);
        if (index === details.length - 1) {
          await lang(page, 'uz');
          await shot(page, 'reservation-confirmation');
          await lang(page, 'en');
        }
      }
    }

    await go(page, '/menu?table=8');
    await checkWidth(page, width, '/menu', errors);
    const track = page.locator('.menu-motion-track');
    assert.ok(await track.locator('article').count() >= 6);
    const labelFit = await track.locator('.menu-motion-label').evaluateAll((labels) => labels.every((label) =>
      label.getBoundingClientRect().height + 16 < label.parentElement.clientHeight && label.scrollWidth <= label.clientWidth + 1));
    assert.ok(labelFit);
    if (width === 390) {
      await lang(page, 'uz');
      await shot(page, 'video-menu');
      await lang(page, 'en');
    }
    const search = page.getByRole('searchbox', { name: 'Search dishes' });
    await page.getByRole('button', { name: 'Italian', exact: true }).click();
    assert.equal(await page.locator('.menu-category h2').allTextContents().then((names) => names.join()), 'Italian');
    await search.fill('truffle');
    await page.getByRole('button', { name: 'View dish details: Truffle Fettuccine' }).click();
    await page.getByRole('dialog').getByRole('heading', { name: 'Truffle Fettuccine' }).waitFor();
    await page.keyboard.press('Escape');
    await page.getByRole('dialog').waitFor({ state: 'hidden' });
    if (width === 390) {
      await go(page, '/menu?table=8&dish=truffle-fettuccine');
      await page.getByRole('dialog').getByRole('heading', { name: 'Truffle Fettuccine' }).waitFor();
      await page.keyboard.press('Escape');
      await page.getByRole('dialog').waitFor({ state: 'hidden' });
      assert.equal(new URL(page.url()).searchParams.get('table'), '8');
      await search.fill('truffle');
    }
    await page.getByRole('button', { name: 'Add to cart: Truffle Fettuccine' }).click();
    const dock = page.locator('.menu-cart-dock');
    await dock.waitFor();
    const dockBox = await dock.boundingBox();
    assert.ok(dockBox && dockBox.x >= 0 && dockBox.x + dockBox.width <= width + 1);
    if (width <= 700) {
      const nav = await page.locator('.mobile-nav').boundingBox();
      assert.ok(nav && nav.height <= 58 && dockBox.y + dockBox.height < nav.y);
    }
    await lang(page, 'ru');
    assert.match(await dock.textContent(), /сум/u);
    assert.equal(new URL(page.url()).searchParams.get('table'), '8');
    assert.equal(await dock.locator('.menu-cart-count').textContent(), '1');
    if (width === 390) {
      await lang(page, 'uz');
      await shot(page, 'floating-cart');
      await lang(page, 'ru');
    }
    await page.reload();
    await dock.waitFor();
    assert.equal(await page.locator('html').getAttribute('lang'), 'ru');
    assert.equal(await dock.locator('.menu-cart-count').textContent(), '1');
    await dock.getByRole('link').click();
    await page.getByRole('heading', { name: 'Корзина', exact: true }).waitFor();
    assert.equal(await dock.count(), 0);
    await checkWidth(page, width, '/cart', errors);
    await lang(page, 'en');
    await go(page, '/delivery');
    await lang(page, 'ru');
    assert.ok((await page.locator('main').textContent()).includes('Доставка'));
    await checkWidth(page, width, '/delivery', errors);
    await page.close();
    console.log(`PASS ${browserName} ${width}px homepage, gallery, reservations, menu, cart and delivery`);
  }

  const playback = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await go(playback, '/menu');
  await playback.waitForFunction(() => Array.from(document.querySelectorAll('.menu-motion-card video')).some((video) =>
    !video.paused && video.readyState >= 2 && video.muted && video.loop));
  await playback.locator('.menu-motion-pause').click();
  await playback.waitForFunction(() => Array.from(document.querySelectorAll('.menu-motion-card video')).every((video) => video.paused));
  console.log(`PASS ${browserName} local menu playback and pause`);
} finally {
  await browser?.close();
  await new Promise((done) => server.httpServer.close(done));
}
