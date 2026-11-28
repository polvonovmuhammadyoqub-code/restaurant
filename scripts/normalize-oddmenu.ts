import { createHash } from 'node:crypto';
import type { MenuCategory, MenuData, MenuDish } from '../src/types/menu.ts';

export type RawDish = {
  id?: unknown;
  slug?: unknown;
  name?: unknown;
  description?: unknown;
  price?: unknown;
  oldPrice?: unknown;
  image?: unknown;
  weight?: unknown;
  ingredients?: unknown;
  available?: unknown;
  currency?: unknown;
};

export type RawCategory = {
  id?: unknown;
  name?: unknown;
  order?: unknown;
  dishes: RawDish[];
};

export type RawMenu = {
  restaurant: {
    name?: unknown;
    description?: unknown;
    image?: unknown;
    phone?: unknown;
    instagram?: unknown;
    address?: unknown;
    workingHours?: unknown;
  };
  categories: RawCategory[];
  currency?: unknown;
};

function cleanText(value: unknown): string | null {
  return typeof value === 'string' ? value.replace(/\s+/gu, ' ').trim() || null : null;
}

function sourceId(value: unknown): string | null {
  return typeof value === 'number' && Number.isSafeInteger(value) ? String(value) : cleanText(value);
}

function normalizedText(value: string | null): string {
  return value?.normalize('NFKC').replace(/[‘’ʻʼ`]/gu, "'").toLowerCase() ?? '';
}

function stableId(values: Array<string | number | null>): string {
  return createHash('sha256').update(JSON.stringify(values)).digest('hex').slice(0, 20);
}

function dishSlug(name: string, stableKey: string): string {
  const base = normalizedText(name)
    .replace(/'/gu, '')
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .replace(/^-|-$/gu, '');
  return `${base || 'dish'}-${stableKey}`;
}

function validUrl(value: unknown, source: URL): string | null {
  const text = cleanText(value);
  if (!text || text.startsWith('#')) return null;
  try {
    const url = new URL(text, source);
    if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) return null;
    url.hash = '';
    return url.href;
  } catch {
    return null;
  }
}

const currencies = new Set(Intl.supportedValuesOf('currency'));
const currencyAliases = new Map([
  ["so'm", 'UZS'], ['sum', 'UZS'], ['сум', 'UZS'], ['сўм', 'UZS'],
  ['₽', 'RUB'], ['руб', 'RUB'], ['руб.', 'RUB'], ['р.', 'RUB'],
  ['€', 'EUR'], ['£', 'GBP'], ['₴', 'UAH'], ['₺', 'TRY'], ['₸', 'KZT'], ['₹', 'INR'], ['₾', 'GEL'],
  ['us$', 'USD'], ['ca$', 'CAD'], ['a$', 'AUD'], ['nz$', 'NZD'], ['hk$', 'HKD'], ['r$', 'BRL'],
]);
const ambiguousSymbols = new Set(['$', '¥', 'kr', 'som']);

function currencyCode(label: string): string | null {
  const upper = label.toUpperCase();
  return currencies.has(upper) ? upper : currencyAliases.get(normalizedText(label)) ?? null;
}

function narrowSymbolMatches(symbol: string, currency: string): boolean {
  if (symbol === 'som') return currency === 'UZS' || currency === 'KGS';

  const parts = new Intl.NumberFormat('en', { style: 'currency', currency, currencyDisplay: 'narrowSymbol' }).formatToParts(0);
  const narrowSymbol = parts.find(({ type }) => type === 'currency')?.value;
  return normalizedText(narrowSymbol ?? null) === symbol;
}

type Price = {
  amount: number | null;
  currency: string | null;
  symbol: string | null;
};

const missingPrice: Price = { amount: null, currency: null, symbol: null };

function readPrice(value: unknown): Price {
  if (typeof value === 'number') {
    const amount = Number.isFinite(value) && value >= 0 && value <= Number.MAX_SAFE_INTEGER ? value : null;
    return { ...missingPrice, amount };
  }
  if (typeof value !== 'string') return missingPrice;

  const text = value.normalize('NFKC').replace(/\s+/gu, ' ').trim();
  const match = /^([^\d]*)(\d[\d., ]*)([^\d]*)$/u.exec(text);
  if (!match) return missingPrice;

  const labels = [match[1].trim(), match[3].trim()].filter(Boolean);
  let currency: string | null = null;
  let symbol: string | null = null;
  for (const label of labels) {
    const code = currencyCode(label);
    if (code) {
      if (currency && currency !== code) return missingPrice;
      currency = code;
    } else {
      const marker = normalizedText(label);
      if (!ambiguousSymbols.has(marker) || (symbol && symbol !== marker)) return missingPrice;
      symbol = marker;
    }
  }

  const digits = match[2].trim();
  const grouped = /^\d{1,3}([ ,.])\d{3}(?:\1\d{3})*(?:([.,])\d{1,3})?$/u.exec(digits);
  let amount = NaN;
  if (grouped && grouped[1] !== grouped[2]) {
    amount = Number(digits.replaceAll(grouped[1], '').replace(',', '.'));
  } else if (/^\d+(?:[.,]\d{1,3})?$/u.test(digits)) {
    amount = Number(digits.replace(',', '.'));
  }

  return { amount: Number.isFinite(amount) && amount <= Number.MAX_SAFE_INTEGER ? amount : null, currency, symbol };
}

function amountInCurrency({ amount, currency, symbol }: Price, selected: string | null): number | null {
  if (currency && currency !== selected) return null;
  if (symbol && (!selected || !narrowSymbolMatches(symbol, selected))) return null;
  return amount;
}

function normalizeAvailability(value: unknown): boolean | null {
  if (typeof value === 'boolean') return value;
  const text = cleanText(value)?.toLowerCase().replace(/^https?:\/\/schema\.org\//u, '');
  if (text === 'true' || text === 'instock') return true;
  if (text === 'false' || text === 'outofstock' || text === 'soldout') return false;
  return null;
}

function normalizeTextList(value: unknown): string | null {
  return Array.isArray(value) ? value.map(cleanText).filter(Boolean).join(', ') || null : cleanText(value);
}

function normalizeOrder(value: unknown, index: number): number {
  const order = typeof value === 'string' && /^\d+$/u.test(value.trim()) ? Number(value) : value;
  return typeof order === 'number' && Number.isSafeInteger(order) && order >= 0 ? order : index;
}

export function normalizeMenu(raw: RawMenu, source: URL): MenuData {
  const name = cleanText(raw.restaurant.name);
  if (!name) throw new Error('The source menu does not provide a restaurant name.');

  const categories = new Map<string, MenuCategory>();
  const dishes = new Map<string, MenuDish>();

  for (const [index, entry] of raw.categories.entries()) {
    const categoryName = cleanText(entry.name);
    if (!categoryName) {
      if (entry.dishes.length) throw new Error('The source contains dishes without a named category.');
      continue;
    }

    const categoryId = sourceId(entry.id) ?? `category-${stableId([normalizedText(categoryName)])}`;
    if (!categories.has(categoryId)) {
      categories.set(categoryId, { id: categoryId, name: categoryName, order: normalizeOrder(entry.order, index) });
    }

    for (const item of entry.dishes) {
      const dishName = cleanText(item.name);
      if (!dishName) throw new Error(`The category "${categoryName}" contains a dish without a name.`);

      const sourceDishId = sourceId(item.id);
      const description = cleanText(item.description);
      const current = readPrice(item.price);
      const previous = readPrice(item.oldPrice);
      const declared = cleanText(item.currency) ?? cleanText(raw.currency);
      const currency = current.currency ?? currencyCode(declared ?? '') ?? previous.currency;
      const price = amountInCurrency(current, currency);
      const oldPrice = amountInCurrency(previous, currency);
      const weight = sourceId(item.weight);
      const ingredients = normalizeTextList(item.ingredients);
      const fingerprint = sourceDishId === null
        ? [
          categoryId, 'content', normalizedText(dishName), normalizedText(description),
          price, oldPrice, currency, normalizedText(weight), normalizedText(ingredients),
        ]
        : [categoryId, 'source', sourceDishId];
      const stableKey = stableId(fingerprint);
      const id = `dish-${stableKey}`;
      const slug = cleanText(item.slug) ?? dishSlug(dishName, stableKey);
      const image = validUrl(item.image, source);
      const available = normalizeAvailability(item.available);
      const existing = dishes.get(id);

      if (existing) {
        existing.description ??= description;
        if (existing.price === null && price !== null) {
          if (existing.currency !== currency) existing.oldPrice = null;
          existing.price = price;
          existing.currency = currency;
        }
        if (existing.currency === null && existing.price === price) existing.currency = currency;
        if (existing.currency === currency) existing.oldPrice ??= oldPrice;
        existing.image ??= image;
        existing.weight ??= weight;
        existing.ingredients ??= ingredients;
        existing.available ??= available;
      } else {
        dishes.set(id, {
          id, slug, name: dishName, description, price, oldPrice, currency, image, weight, ingredients, categoryId,
          available, sourceId: sourceDishId,
        });
      }
    }
  }

  if (!categories.size || !dishes.size) throw new Error('The source did not contain a non-empty menu.');

  return {
    restaurant: {
      name,
      description: cleanText(raw.restaurant.description),
      image: validUrl(raw.restaurant.image, source),
      phone: cleanText(raw.restaurant.phone)?.replace(/^tel:/iu, '').trim() || null,
      instagram: validUrl(raw.restaurant.instagram, source),
      address: cleanText(raw.restaurant.address),
      workingHours: normalizeTextList(raw.restaurant.workingHours),
    },
    categories: [...categories.values()].sort((left, right) => left.order - right.order),
    dishes: [...dishes.values()],
  };
}
