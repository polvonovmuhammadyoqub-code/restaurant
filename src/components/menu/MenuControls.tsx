import { useLanguage } from '../../i18n/LanguageContext';
import { motion } from 'framer-motion';
import { Search, X } from 'lucide-react';
import { useRef, type RefObject } from 'react';
import type { MenuCategory } from '../../types/menu';

export function MenuSearch({ input, value, onChange }: {
  input: RefObject<HTMLInputElement | null>;
  value: string;
  onChange: (value: string) => void;
}) {
  const { t } = useLanguage();
  return (
    <div className="menu-search">
      <Search size={19} aria-hidden="true" />
      <input
        ref={input}
        type="search"
        aria-label={t("Taom qidirish")}
        placeholder={t("Taom qidiring...")}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
      {value && (
        <button type="button" aria-label={t("Qidiruvni tozalash")} onClick={() => {
          onChange('');
          input.current?.focus();
        }}>
          <X size={19} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

export function CategoryTabs({ categories, selected, onSelect }: {
  categories: MenuCategory[];
  selected: string;
  onSelect: (categoryId: string) => void;
}) {
  const { t } = useLanguage();
  const rail = useRef<HTMLDivElement>(null);
  return (
    <div className="menu-tabs">
      <div className="menu-filters" ref={rail} role="group" aria-label={t("Taom toifalari")}>
        {[{ id: '', name: 'Barchasi' }, ...categories].map(({ id, name }) => (
          <button
            key={id}
            type="button"
            aria-pressed={selected === id}
            onClick={(event) => {
              const selectedTab = event.currentTarget;
              const scroller = rail.current;
              if (scroller) {
                const offset = selectedTab.getBoundingClientRect().left - scroller.getBoundingClientRect().left;
                scroller.scrollBy({ left: offset - (scroller.clientWidth - selectedTab.offsetWidth) / 2 });
              }
              onSelect(id);
            }}
          >
            {selected === id && (
              <motion.span
                className="menu-tab-indicator"
                layoutId="menu-category-indicator"
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                aria-hidden="true"
              />
            )}
            <span>{t(name)}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
