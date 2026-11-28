import { load } from 'cheerio';
import type { RawCategory, RawDish, RawMenu } from './normalize-oddmenu.ts';

type RecordValue = Record<string, unknown>;
type MenuCandidate = (raw: RawMenu) => void;

function record(value: unknown): RecordValue | undefined {
  if (value && typeof value === 'object' && !Array.isArray(value)) return value as RecordValue;
}

function list(value: unknown): unknown[] {
  if (value == null) return [];
  return Array.isArray(value) ? value : [value];
}

function records(value: unknown): RecordValue[] {
  return list(value).map(record).filter((entry) => entry !== undefined);
}

function isType(value: RecordValue, type: string): boolean {
  return list(value['@type']).some((item) => typeof item === 'string' && item.split(/[/:]/u).pop() === type);
}

function structuredImage(value: unknown): unknown {
  const [image] = list(value);
  const details = record(image);
  return details ? details.contentUrl ?? details.url : image;
}

function structuredAddress(value: unknown): unknown {
  const details = record(value);
  if (!details) return value;
  return [
    details.streetAddress, details.addressLocality, details.addressRegion, details.postalCode, details.addressCountry,
  ].filter((line) => typeof line === 'string' && line.trim()).join(', ');
}

function sourceInstagram(value: unknown): string | undefined {
  return list(value).find((entry): entry is string => {
    if (typeof entry !== 'string') return false;
    try {
      return ['instagram.com', 'www.instagram.com'].includes(new URL(entry).hostname);
    } catch {
      return false;
    }
  });
}

function readSchemaRestaurant(restaurant: RecordValue, graph: Map<string, RecordValue>): RawMenu | undefined {
  function linkedRecords(value: unknown): RecordValue[] {
    return list(value).map((entry) => {
      if (typeof entry === 'string') return graph.get(entry);
      const item = record(entry);
      if (!item) return;
      const id = item['@id'];
      return typeof id === 'string' ? graph.get(id) ?? item : item;
    }).filter((entry) => entry !== undefined);
  }

  const categories: RawCategory[] = [];
  const visited = new Set<RecordValue>();
  function readSection(section: RecordValue) {
    if (visited.has(section)) return;
    visited.add(section);
    const items = linkedRecords(section.hasMenuItem);
    if (items.length) {
      categories.push({
        id: section.identifier ?? section['@id'],
        name: section.name,
        order: section.position,
        dishes: items.map((item) => {
          const offer = linkedRecords(item.offers)[0];
          const priceDetails = linkedRecords(offer?.priceSpecification)[0];
          return {
            id: item.identifier ?? item['@id'],
            name: item.name,
            description: item.description,
            image: structuredImage(item.image),
            price: offer?.price ?? priceDetails?.price,
            currency: offer?.priceCurrency ?? priceDetails?.priceCurrency,
            available: offer?.availability,
            weight: item.weight,
            ingredients: item.recipeIngredient,
          };
        }),
      });
    }
    for (const child of linkedRecords(section.hasMenuSection)) readSection(child);
  }

  for (const menu of linkedRecords(restaurant.hasMenu ?? restaurant.menu)) readSection(menu);
  if (!categories.length) return;
  return {
    restaurant: {
      name: restaurant.name,
      description: restaurant.description,
      image: structuredImage(restaurant.logo ?? restaurant.image),
      phone: restaurant.telephone,
      instagram: sourceInstagram(restaurant.sameAs),
      address: structuredAddress(restaurant.address),
      workingHours: restaurant.openingHours,
    },
    categories,
  };
}

function readMenuRecord(value: RecordValue): RawMenu | undefined {
  const restaurant = record(value.restaurant);
  if (!restaurant || !Array.isArray(value.categories)) return;
  const categories = records(value.categories);
  const looseDishes = records(value.dishes);
  if (!categories.some((category) => Array.isArray(category.dishes)) && !Array.isArray(value.dishes)) return;

  const byCategory = new Map<string, RecordValue[]>();
  for (const dish of looseDishes) {
    if (typeof dish.categoryId !== 'number' && typeof dish.categoryId !== 'string') {
      throw new Error('A dish in the structured response has no category ID.');
    }
    const id = String(dish.categoryId);
    const dishes = byCategory.get(id) ?? [];
    dishes.push(dish);
    byCategory.set(id, dishes);
  }

  const normalizedCategories = categories.map((category) => {
    const id = String(category.id);
    const dishes: RawDish[] = [...records(category.dishes), ...(byCategory.get(id) ?? [])];
    byCategory.delete(id);
    return { id: category.id, name: category.name, order: category.order, dishes };
  });
  if (byCategory.size) throw new Error('The structured response refers to an unknown category ID.');

  return { restaurant, currency: value.currency, categories: normalizedCategories };
}

export function visitMenuJson(value: unknown, onCandidate: MenuCandidate): void {
  const queue = [...list(value)];
  const graph = new Map<string, RecordValue>();
  const restaurants: RecordValue[] = [];

  for (let index = 0; index < queue.length; index++) {
    const entry = record(queue[index]);
    if (!entry) continue;
    const menu = readMenuRecord(entry);
    if (menu) onCandidate(menu);

    if (isType(entry, 'Restaurant')) restaurants.push(entry);
    if (typeof entry['@id'] === 'string' && Object.keys(entry).length > 1) {
      const existing = graph.get(entry['@id']);
      graph.set(entry['@id'], existing ? { ...existing, ...entry } : entry);
    }
    for (const key of ['@graph', 'data', 'menu', 'props', 'pageProps']) {
      queue.push(...list(entry[key]));
    }
  }

  for (const restaurant of restaurants) {
    const menu = readSchemaRestaurant(restaurant, graph);
    if (menu) onCandidate(menu);
  }
}

export function visitEmbeddedMenuJson(html: string, onCandidate: MenuCandidate): void {
  const document = load(html);
  for (const script of document('script[type="application/ld+json"], script[type="application/json"]')) {
    let value: unknown;
    try {
      value = JSON.parse(document(script).text());
    } catch {
      continue;
    }
    visitMenuJson(value, onCandidate);
  }
}
