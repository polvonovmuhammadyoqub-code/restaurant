import { execFile } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import type { MenuData } from '../src/types/menu.ts';
import { normalizeMenu, type RawMenu } from './normalize-oddmenu.ts';
import { readWithBrowser } from './oddmenu-browser.ts';
import { visitEmbeddedMenuJson, visitMenuJson } from './read-menu-structure.ts';

const run = promisify(execFile);
const canonicalOutput = fileURLToPath(new URL('../src/data/sofra-menu.json', import.meta.url));
const testOutput = fileURLToPath(new URL('../src/data/oddmenu-test-menu.json', import.meta.url));

function isSofraMenu(url: URL): boolean {
  return ['https://oddmenu.com', 'https://www.oddmenu.com'].includes(url.origin)
    && /^\/(?:uz\/)?p\/sofrarestaurant\/?$/u.test(url.pathname);
}

function sourceUrl(input: string | undefined): URL {
  let url: URL;
  try {
    url = new URL(input ?? '');
  } catch {
    throw new Error('Provide a valid menu URL. Usage: npm run import:oddmenu -- URL [OUTPUT_PATH]');
  }
  if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) {
    throw new Error('Use an HTTP or HTTPS menu URL without embedded credentials.');
  }
  url.hash = '';
  return url;
}

async function download(url: URL) {
  try {
    const { stdout } = await run('curl', [
      '--silent', '--show-error', '--fail', '--location', '--max-redirs', '5',
      '--proto', '=http,https', '--proto-redir', '=http,https',
      '--connect-timeout', '10', '--max-time', '25',
      '--write-out', '\n%{url_effective}\n%{content_type}',
      '--', url.href,
    ], { maxBuffer: 10 * 1024 * 1024 });
    const typeStart = stdout.lastIndexOf('\n');
    const urlStart = stdout.lastIndexOf('\n', typeStart - 1);
    return {
      body: stdout.slice(0, urlStart),
      source: sourceUrl(stdout.slice(urlStart + 1, typeStart)),
      contentType: stdout.slice(typeStart + 1),
    };
  } catch (error) {
    const detail = error as Error & { stderr?: string; code?: number | string };
    if (detail.code === 'ENOENT') throw new Error('Install curl to fetch the source menu.', { cause: error });
    throw new Error(`Could not fetch the menu from ${url.host}: ${detail.stderr?.trim() || detail.message}`, { cause: error });
  }
}

function createMenuReader() {
  let parseFailure: Error | undefined;

  function readCandidate(source: URL, visit: (onCandidate: (raw: RawMenu) => void) => void) {
    let data: MenuData | undefined;
    try {
      visit((raw) => {
        if (data) return;
        try {
          data = normalizeMenu(raw, source);
        } catch (error) {
          parseFailure = error as Error;
        }
      });
    } catch (error) {
      parseFailure = error as Error;
    }
    return data;
  }

  const readJson = (value: unknown, source: URL) =>
    readCandidate(source, (onCandidate) => visitMenuJson(value, onCandidate));
  const readHtml = (html: string, source: URL) =>
    readCandidate(source, (onCandidate) => visitEmbeddedMenuJson(html, onCandidate));

  function readResponse(body: string, source: URL, contentType: string) {
    const firstCharacter = body.trimStart()[0];
    const json = contentType.includes('json') || firstCharacter === '{' || firstCharacter === '[';
    if (!json) return { value: readHtml(body, source), method: 'embedded JSON', html: true };

    let payload: unknown;
    try {
      payload = JSON.parse(body.replace(/^\uFEFF/u, ''));
    } catch {
      throw new Error('The source response contained malformed JSON.');
    }
    return { value: readJson(payload, source), method: 'structured JSON', html: false };
  }

  function failure() {
    return parseFailure ?? new Error('No supported structured menu with categories and dishes was found.');
  }

  return { readResponse, readJson, readHtml, failure };
}

async function importMenu(url: URL, requireSofra: boolean) {
  const { body, source, contentType } = await download(url);
  if (requireSofra && !isSofraMenu(source)) {
    throw new Error('The SOFRA source redirected to a different URL. The SOFRA snapshot was left unchanged.');
  }

  const reader = createMenuReader();
  const { value, method, html } = reader.readResponse(body, source, contentType);
  if (value) return { value, method };
  if (html) {
    const fromBrowser = await readWithBrowser(source, reader.readJson, reader.readHtml);
    if (fromBrowser) return fromBrowser;
  }

  throw reader.failure();
}

async function importFixture(name: string | undefined) {
  if (!name || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/u.test(name)) {
    throw new Error('Provide a fixture name. Usage: npm run import:oddmenu:snapshot -- chinor');
  }
  const file = new URL(`../fixtures/oddmenu/${name}.json`, import.meta.url);
  const fixture = JSON.parse(await readFile(file, 'utf8')) as {
    sourceUrl?: string;
    body?: unknown;
    contentType?: string;
  } | null;
  if (!fixture || typeof fixture.sourceUrl !== 'string' || fixture.body == null) {
    throw new Error('A snapshot fixture needs a sourceUrl and a response body.');
  }

  const source = sourceUrl(fixture.sourceUrl);
  const body = typeof fixture.body === 'string' ? fixture.body : JSON.stringify(fixture.body);
  const reader = createMenuReader();
  const { value, method } = reader.readResponse(body, source, fixture.contentType ?? '');
  if (!value) throw reader.failure();
  return { value, method: `local fixture (${method})` };
}

async function writeSnapshot(output: string, data: MenuData) {
  await mkdir(dirname(output), { recursive: true });
  const temp = `${output}.${randomUUID()}.tmp`;
  try {
    await writeFile(temp, `${JSON.stringify(data, null, 2)}\n`, { flag: 'wx' });
    await rename(temp, output);
  } finally {
    await rm(temp, { force: true });
  }
}

async function importLive(input: string | undefined, path: string | undefined) {
  const url = sourceUrl(input);
  const official = isSofraMenu(url);
  const output = path ? resolve(path) : official ? canonicalOutput : testOutput;
  if (!official && output === canonicalOutput) {
    throw new Error('Only the official SOFRA source can write src/data/sofra-menu.json.');
  }

  const result = await importMenu(url, output === canonicalOutput);
  return { ...result, output };
}

async function main() {
  const [, , input, argument] = process.argv;
  const { value, method, output } = input === '--snapshot'
    ? { ...await importFixture(argument), output: testOutput }
    : await importLive(input, argument);
  await writeSnapshot(output, value);

  const withImages = value.dishes.filter((dish) => dish.image).length;
  console.log(`${value.restaurant.name} imported via ${method}`);
  console.log(`Categories: ${value.categories.length}\nDishes: ${value.dishes.length}`);
  console.log(`With images: ${withImages}\nWithout images: ${value.dishes.length - withImages}`);
  console.log(`Saved to ${output}`);
  if (output === testOutput) {
    console.log('To view this test menu locally, start Vite with VITE_ODDMENU_TEST_PREVIEW=1.');
  }
}

try {
  await main();
} catch (error) {
  console.error(`OddMenu import failed: ${error instanceof Error ? error.message : String(error)}`);
  process.exitCode = 1;
}
