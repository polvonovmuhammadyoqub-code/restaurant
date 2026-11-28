import { existsSync } from 'node:fs';
import { setTimeout as delay } from 'node:timers/promises';
import { chromium, type Response } from 'playwright-core';

const systemBrowsers = ['/usr/bin/chromium', '/usr/bin/chromium-browser', '/usr/bin/google-chrome'];
const navigationTimeout = 15_000;
const renderTimeout = 5_000;

type Extraction<T> = { value: T; method: string };

function browserProxy(url: URL) {
  const proxyUrl = url.protocol === 'https:'
    ? process.env.https_proxy || process.env.HTTPS_PROXY
    : process.env.http_proxy || process.env.HTTP_PROXY;
  if (!proxyUrl) return;

  const proxy = new URL(proxyUrl.includes('://') ? proxyUrl : `http://${proxyUrl}`);
  return {
    server: `${proxy.protocol}//${proxy.host}`,
    bypass: process.env.no_proxy || process.env.NO_PROXY,
    username: proxy.username ? decodeURIComponent(proxy.username) : undefined,
    password: proxy.password ? decodeURIComponent(proxy.password) : undefined,
  };
}

function isJsonResponse(response: Response) {
  const contentType = response.headers()['content-type'];
  return response.ok() && /(?:\/|\+)json\b/i.test(contentType ?? '');
}

export async function readWithBrowser<T>(
  url: URL,
  readJson: (value: unknown, source: URL) => T | undefined,
  readHtml: (html: string, source: URL) => T | undefined,
): Promise<Extraction<T> | undefined> {
  const executablePath = process.env.CHROMIUM_PATH || systemBrowsers.find(existsSync);
  const browser = await chromium.launch({
    executablePath,
    proxy: browserProxy(url),
    timeout: navigationTimeout,
  });

  try {
    const page = await browser.newPage();
    let networkResult: Extraction<T> | undefined;
    let parserError: unknown;
    let navigationFailure: number | undefined;

    page.on('response', async (response) => {
      if (response.status() >= 400 && response.request().isNavigationRequest() && response.frame() === page.mainFrame()) {
        navigationFailure = response.status();
      }
      if (networkResult || !isJsonResponse(response)) return;

      // A browser response can disappear if the page navigates before its body completes.
      const payload: unknown = await response.json().catch(() => undefined);
      if (networkResult || payload === undefined) return;

      try {
        const value = readJson(payload, new URL(response.url()));
        if (value !== undefined) networkResult = { value, method: 'Playwright (public JSON response)' };
      } catch (error) {
        parserError ??= error;
      }
    });

    const response = await page.goto(url.href, { waitUntil: 'domcontentloaded', timeout: navigationTimeout }).catch((error) => {
      if (navigationFailure) throw new Error(`Browser received HTTP ${navigationFailure}`);
      throw error;
    });
    if (response && !response.ok()) throw new Error(`Browser received HTTP ${response.status()}`);

    const deadline = Date.now() + renderTimeout;
    do {
      if (networkResult) return networkResult;

      try {
        const value = readHtml(await page.content(), new URL(page.url()));
        if (networkResult) return networkResult;
        if (value !== undefined) return { value, method: 'Playwright (rendered page)' };
      } catch (error) {
        parserError ??= error;
      }

      await delay(200);
    } while (Date.now() < deadline);

    if (networkResult) return networkResult;
    if (parserError) throw parserError;
    return undefined;
  } finally {
    await browser.close();
  }
}
