import assert from 'node:assert/strict';
import test from 'node:test';
import { normalizeMenu, type RawMenu } from './normalize-oddmenu.ts';
import { visitEmbeddedMenuJson, visitMenuJson } from './read-menu-structure.ts';

const source = new URL('https://menu.example.test/p/fixtures');

test('reads all categories and dishes from a nested structured response', () => {
  const categories = Array.from({ length: 9 }, (_, index) => ({
    id: index + 1,
    name: `Section ${index + 1}`,
    order: 9 - index,
  }));
  const rows = categories.flatMap(({ id }) => Array.from({ length: id }, (_, index) => ({
    id: `${id}-${index + 1}`,
    categoryId: String(id),
    name: `Item ${id}-${index + 1}`,
    price: id * 100 + index,
  })));
  const candidates: RawMenu[] = [];

  visitMenuJson({
    data: {
      menu: { restaurant: { name: 'Fixture Restaurant' }, currency: 'EUR', categories, dishes: rows },
    },
  }, (candidate) => candidates.push(candidate));

  assert.equal(candidates.length, 1);
  const result = normalizeMenu(candidates[0], source);
  assert.equal(result.restaurant.name, 'Fixture Restaurant');
  assert.deepEqual(result.categories.map(({ id }) => id), ['9', '8', '7', '6', '5', '4', '3', '2', '1']);
  assert.equal(result.dishes.length, 45);
  assert.deepEqual(result.dishes.map(({ sourceId, name, categoryId, price, currency }) => ({
    id: sourceId, name, categoryId, price, currency,
  })), rows.map((row) => ({ ...row, currency: 'EUR' })));
});

test('reads linked menu sections, dishes, and prices from embedded JSON-LD', () => {
  const payload = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Restaurant',
        '@id': '#restaurant',
        name: 'Fixture Restaurant',
        hasMenu: { '@id': '#menu' },
        telephone: '+123456789',
        address: { '@type': 'PostalAddress', streetAddress: 'Example Street', addressLocality: 'Example City' },
      },
      { '@type': 'Menu', '@id': '#menu', hasMenuSection: ['#section'] },
      {
        '@type': 'MenuSection',
        '@id': '#section',
        name: 'Fixture section',
        hasMenuItem: ['#item-one', '#item-two'],
      },
      {
        '@type': 'MenuItem',
        '@id': '#item-one',
        name: 'Fixture dish one',
        description: 'Fixture description',
        image: { '@type': 'ImageObject', contentUrl: '/fixture.jpg' },
        offers: { '@id': '#offer' },
      },
      {
        '@type': 'Offer',
        '@id': '#offer',
        priceSpecification: { price: 7.5, priceCurrency: 'GBP' },
        availability: 'https://schema.org/InStock',
      },
      { '@type': 'MenuItem', '@id': '#item-two', name: 'Fixture dish two' },
    ],
  };
  const candidates: RawMenu[] = [];

  visitEmbeddedMenuJson(`
    <script type="application/json">not valid JSON</script>
    <script type="application/ld+json">${JSON.stringify(payload)}</script>
  `, (candidate) => candidates.push(candidate));

  assert.equal(candidates.length, 1);
  const result = normalizeMenu(candidates[0], source);
  assert.equal(result.restaurant.address, 'Example Street, Example City');
  assert.equal(result.restaurant.phone, '+123456789');
  assert.deepEqual(result.categories, [{ id: '#section', name: 'Fixture section', order: 0 }]);
  assert.deepEqual(result.dishes.map(({ name, description, categoryId, price, currency, image, available }) => ({
    name, description, categoryId, price, currency, image, available,
  })), [
    {
      name: 'Fixture dish one',
      description: 'Fixture description',
      categoryId: '#section',
      price: 7.5,
      currency: 'GBP',
      image: 'https://menu.example.test/fixture.jpg',
      available: true,
    },
    {
      name: 'Fixture dish two',
      description: null,
      categoryId: '#section',
      price: null,
      currency: null,
      image: null,
      available: null,
    },
  ]);
});

test('rejects dishes that refer to missing categories', () => {
  assert.throws(() => visitMenuJson({
    restaurant: { name: 'Fixture Restaurant' },
    categories: [{ id: 'known', name: 'Known section' }],
    dishes: [{ categoryId: 'unlisted', name: 'Orphaned item' }],
  }, () => assert.fail('An inconsistent response produced an import candidate.')), /unknown category ID/);
});
