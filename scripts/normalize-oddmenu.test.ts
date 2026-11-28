import assert from 'node:assert/strict';
import test from 'node:test';
import { normalizeMenu, type RawDish, type RawMenu } from './normalize-oddmenu.ts';

const source = new URL('https://oddmenu.com/p/example');
const sampleMenu = {
  restaurant: {
    name: '  Example Restaurant  ',
    phone: 'tel:+123456789',
    workingHours: ['Mo-Fr 09:00-17:00', 'Sa 09:00-13:00'],
  },
  categories: [
    {
      id: 3,
      name: 'Test category',
      order: '2',
      dishes: [
        { id: 'a', name: ' First dish ', price: '45\u202f000 so‘m', oldPrice: '50,000 UZS', image: '/uploads/dish.webp#thumbnail' },
        { id: 'a', name: 'First dish', ingredients: ['Onion', '  Rice '], available: 'https://schema.org/InStock' },
        { name: 'Second dish', price: '45 to 50 thousand', image: 'javascript:void(0)' },
      ],
    },
    { name: 'Empty category', order: 0, dishes: [] },
    { id: 3, name: 'Test category', dishes: [{ name: 'Second dish', price: null }] },
    { id: '4', name: 'Another category', dishes: [{ id: 'a', name: 'First dish', price: 45000 }] },
  ],
} satisfies RawMenu;

test('normalizes menus, retains category order, and deduplicates within a category', () => {
  const output = normalizeMenu(sampleMenu, source);

  assert.equal(output.restaurant.name, 'Example Restaurant');
  assert.equal(output.restaurant.phone, '+123456789');
  assert.equal(output.restaurant.image, null);
  assert.equal(output.restaurant.workingHours, 'Mo-Fr 09:00-17:00, Sa 09:00-13:00');
  assert.deepEqual(output.categories.map(({ name }) => name), ['Empty category', 'Test category', 'Another category']);
  assert.equal(output.dishes.length, 3);
  assert.equal(new Set(output.dishes.map(({ id }) => id)).size, 3);
  assert.ok(output.dishes.every(({ categoryId }) => output.categories.some(({ id }) => id === categoryId)));
  assert.deepEqual(output.dishes.slice(0, 2).map(({ name, price, image }) => ({ name, price, image })), [
    { name: 'First dish', price: 45000, image: 'https://oddmenu.com/uploads/dish.webp' },
    { name: 'Second dish', price: null, image: null },
  ]);
  assert.equal(output.dishes[0].oldPrice, 50000);
  assert.equal(output.dishes[0].currency, 'UZS');
  assert.equal(output.dishes[0].sourceId, 'a');
  assert.equal(output.dishes[0].ingredients, 'Onion, Rice');
  assert.equal(output.dishes[0].available, true);
  assert.equal(output.dishes[1].available, null);
  assert.deepEqual(output, normalizeMenu(sampleMenu, source));
});

test('normalizes explicit ISO currencies and rejects malformed prices', () => {
  const dishes: RawDish[] = [
    { name: 'A', price: 12345 },
    { name: 'B', price: '12 345,50 soʻm' },
    { name: 'C', price: 'UZS 12,345.50' },
    { name: 'D', price: '12.345,50 сум' },
    { name: 'E', price: '12,34,56' },
    { name: 'F', price: 12, currency: 'USD' },
    { name: 'G', price: '$12' },
    { name: 'H', price: -20000 },
    { name: 'I', price: '9007199254740992' },
  ];
  const output = normalizeMenu({
    restaurant: { name: 'Example Restaurant' },
    currency: 'UZS',
    categories: [{ name: 'Test category', dishes }],
  }, source);

  assert.deepEqual(output.dishes.map(({ price }) => price), [12345, 12345.5, 12345.5, 12345.5, null, 12, null, null, null]);
  assert.equal(output.dishes[0].currency, 'UZS');
  assert.equal(output.dishes[5].currency, 'USD');
});

test('uses explicit currency symbols and respects ambiguity without currency evidence', () => {
  const dishes: RawDish[] = [
    { name: 'Rubles', price: '₽1 234,50', oldPrice: '1 500 руб.' },
    { name: 'Euros', price: '€12,50', oldPrice: '£14' },
    { name: 'Pounds', price: '19.95 £' },
    { name: 'Unspecified', price: 42 },
    { name: 'Ambiguous dollar', price: '$15' },
    { name: 'Australian dollars', price: '$15', currency: 'AUD' },
    { name: 'US dollars', price: '$19 USD' },
    { name: 'Ambiguous yen or yuan', price: '¥80' },
    { name: 'Yen', price: '¥80', currency: 'JPY' },
    { name: 'Inconsistent currency', price: 'EUR 20 USD' },
  ];
  const output = normalizeMenu({
    restaurant: sampleMenu.restaurant,
    categories: [{ name: 'Test category', dishes }],
  }, source);

  assert.deepEqual(output.dishes.map(({ price, oldPrice, currency }) => [price, oldPrice, currency]), [
    [1234.5, 1500, 'RUB'],
    [12.5, null, 'EUR'],
    [19.95, null, 'GBP'],
    [42, null, null],
    [null, null, null],
    [15, null, 'AUD'],
    [19, null, 'USD'],
    [null, null, null],
    [80, null, 'JPY'],
    [null, null, null],
  ]);
});

test('rejects empty menus and dishes without a named category', () => {
  assert.throws(() => normalizeMenu({ ...sampleMenu, categories: [] }, source), /non-empty menu/);
  assert.throws(() => normalizeMenu({
    ...sampleMenu,
    categories: [{ dishes: [{ name: 'Uncategorized dish' }] }],
  }, source), /without a named category/);
});
