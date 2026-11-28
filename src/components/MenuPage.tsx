import { useState } from 'react';
import { restaurant } from '../config/restaurant';
import { importedMenu, testMenu } from '../data/menu';

const menu = testMenu ?? importedMenu;
const categories = [...(menu?.categories ?? [])].sort((first, second) => first.order - second.order);
const dishes = menu?.dishes ?? [];
const priceFormat = new Intl.NumberFormat('uz-Latn-UZ');

function normalizeSearch(text: string) {
  return text.normalize('NFKC').toLocaleLowerCase('uz').replace(/[`’‘ʻʼ]/g, "'");
}

export function MenuPage() {
  const [query, setQuery] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const title = `${testMenu?.restaurant.name ?? restaurant.restaurantName} menyusi`;

  if (dishes.length === 0) {
    return (
      <section className="menu-page" aria-labelledby="menu-title">
        <h1 id="menu-title">{title}</h1>
        <p>Menyu ma’lumotlari hozircha mavjud emas.</p>
      </section>
    );
  }

  const search = normalizeSearch(query.trim());
  const filteredCategories = categories.filter((category) => !categoryId || category.id === categoryId);
  const groups = filteredCategories.map((category) => ({
    category,
    dishes: dishes.filter((dish) =>
      dish.categoryId === category.id &&
      [dish.name, dish.description ?? '', category.name].some((text) => normalizeSearch(text).includes(search)),
    ),
  })).filter(({ dishes }) => dishes.length > 0);

  return (
    <section className="menu-page" aria-labelledby="menu-title">
      <h1 id="menu-title">{title}</h1>
      {testMenu && <p className="menu-test-note">Test menyu — {testMenu.restaurant.name}</p>}
      <div className="menu-controls">
        <label>
          Taom qidirish
          <input type="search" placeholder="Taom qidiring..." value={query} onChange={(event) => setQuery(event.target.value)} />
        </label>
        <label>
          Toifa
          <select value={categoryId} onChange={(event) => setCategoryId(event.target.value)}>
            <option value="">Barchasi</option>
            {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
          </select>
        </label>
      </div>

      {groups.length === 0 && <p role="status">Taom topilmadi.</p>}
      {groups.map(({ category, dishes }) => (
        <section className="menu-category" key={category.id}>
          <h2>{category.name}</h2>
          <ul>
            {dishes.map((dish) => (
              <li className="menu-dish" key={dish.id}>
                {dish.image && (
                  <img
                    className="menu-dish-image"
                    src={dish.image}
                    alt=""
                    width={80}
                    height={80}
                    loading="lazy"
                    onError={(event) => { event.currentTarget.hidden = true; }}
                  />
                )}
                <div className="menu-dish-details">
                  <h3>{dish.name}</h3>
                  {dish.description && <p>{dish.description}</p>}
                  {dish.weight && <p>{dish.weight}</p>}
                  {dish.price !== null && (
                    <p className="menu-price">
                      {priceFormat.format(dish.price)}
                      {dish.currency && ` ${dish.currency === 'UZS' ? 'so‘m' : dish.currency}`}
                    </p>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </section>
  );
}
