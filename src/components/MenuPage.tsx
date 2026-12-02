import { useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { importedMenu, testMenu } from '../data/menu';
import { useCart } from '../features/cart/CartContext';
import type { MenuDish } from '../types/menu';
import { DishCard } from './menu/DishCard';
import { DishModal } from './menu/DishModal';
import { CategoryTabs, MenuSearch } from './menu/MenuControls';
import { MenuCartBar } from './menu/MenuCartBar';
import { MenuVideoHero } from './menu/MenuVideoHero';
import './menu/menu.css';

const menu = testMenu ?? importedMenu;
const categories = [...(menu?.categories ?? [])].sort((first, second) => first.order - second.order);
const dishes = menu?.dishes ?? [];

function normalizeSearch(text: string) {
  return text.normalize('NFKC').toLocaleLowerCase('uz').replace(/[`’‘ʻʼ]/g, "'");
}

export function MenuPage() {
  const [query, setQuery] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [selectedDish, setSelectedDish] = useState<{ dish: MenuDish; category: string }>();
  const input = useRef<HTMLInputElement>(null);
  const results = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  const { addItem, lines, increment, decrement } = useCart();

  const quantities = new Map(lines.map((line) => [line.dishId, line.quantity]));
  const search = normalizeSearch(query.trim());
  const groups = categories
    .filter((category) => !categoryId || category.id === categoryId)
    .map((category) => ({
      category,
      items: dishes.filter((dish) =>
        dish.categoryId === category.id &&
        (!search || [dish.name, dish.description, dish.ingredients, category.name]
          .some((text) => text && normalizeSearch(text).includes(search))),
      ),
    }))
    .filter(({ items }) => items.length > 0);

  function selectCategory(id: string) {
    setCategoryId(id);
    if (results.current && results.current.getBoundingClientRect().top < 160) {
      results.current.scrollIntoView({ block: 'start', behavior: reduceMotion ? 'instant' : 'smooth' });
    }
  }

  return (
    <section className="menu-page" aria-labelledby="menu-title">
      <MenuVideoHero />
      {dishes.length === 0 ? (
        <div className="menu-empty">
          <p>Menyu ma’lumotlari hozircha mavjud emas.</p>
          <Link className="button" to="/"><ArrowLeft size={16} aria-hidden="true" /> Bosh sahifaga qaytish</Link>
        </div>
      ) : (
        <>
          <MenuSearch input={input} value={query} onChange={setQuery} />
          <CategoryTabs categories={categories} selected={categoryId} onSelect={selectCategory} />

          <div className="menu-results" ref={results}>
            {groups.length === 0 && (
              <motion.div
                className="menu-empty"
                initial={reduceMotion ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <p role="status">{search ? 'Taom topilmadi.' : 'Bu toifada hozircha taomlar yo‘q.'}</p>
                <button className="button" type="button" onClick={() => {
                  setQuery('');
                  setCategoryId('');
                  input.current?.focus();
                }}>Filtrlarni tozalash</button>
              </motion.div>
            )}
            {groups.map(({ category, items }) => (
              <section className="menu-category" key={category.id}>
                <h2>{category.name}</h2>
                <ul className="menu-grid">
                  {items.map((dish, index) => (
                    <DishCard
                      key={dish.id}
                      dish={dish}
                      index={index}
                      quantity={quantities.get(dish.id) ?? 0}
                      onOpen={() => setSelectedDish({ dish, category: category.name })}
                      onAdd={() => addItem(dish)}
                      onIncrement={() => increment(dish.id)}
                      onDecrement={() => decrement(dish.id)}
                    />
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </>
      )}
      <MenuCartBar />
      {selectedDish && (
        <DishModal
          key={selectedDish.dish.id}
          {...selectedDish}
          onClose={() => setSelectedDish(undefined)}
          onAdd={addItem}
        />
      )}
    </section>
  );
}
