import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { MenuDish } from '../../types/menu';
import type { CartLine, CartState } from './cartTypes';

const CartContext = createContext<CartState | null>(null);

function isQuantity(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value > 0;
}

function isStoredLine(value: unknown): value is CartLine {
  if (!value || typeof value !== 'object') return false;
  const line = value as Partial<CartLine>;
  return typeof line.dishId === 'string' && line.dishId.trim().length > 0
    && typeof line.name === 'string' && line.name.trim().length > 0
    && isQuantity(line.quantity)
    && (line.unitPrice === null || (typeof line.unitPrice === 'number' && Number.isFinite(line.unitPrice) && line.unitPrice >= 0))
    && (line.currency === null || (typeof line.currency === 'string' && /^[A-Z]{3}$/u.test(line.currency)));
}

function loadCart(storageKey: string): CartLine[] {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(storageKey) ?? '[]');
    if (!Array.isArray(stored)) return [];
    const lines = new Map<CartLine['dishId'], CartLine>();
    for (const value of stored) {
      if (!isStoredLine(value) || lines.has(value.dishId)) continue;
      const { dishId, name, unitPrice, currency, quantity } = value;
      lines.set(dishId, { dishId, name, unitPrice, currency, quantity });
    }
    return [...lines.values()];
  } catch {
    return [];
  }
}

export function CartProvider({ preview, children }: { preview: boolean; children: ReactNode }) {
  const storageKey = preview ? 'sofra-cart-preview-v1' : 'sofra-cart-v1';
  const [lines, setLines] = useState(() => loadCart(storageKey));

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(lines));
    } catch {
      // Cart interactions still work for this page when storage is unavailable.
    }
  }, [lines, storageKey]);

  function addItem(dish: MenuDish, quantity = 1) {
    if (dish.available === false || !isQuantity(quantity)) return;

    setLines((current) => {
      const existing = current.find(({ dishId }) => dishId === dish.id);
      const nextQuantity = (existing?.quantity ?? 0) + quantity;
      if (!isQuantity(nextQuantity)) return current;

      const line: CartLine = {
        dishId: dish.id,
        name: dish.name,
        unitPrice: dish.price,
        currency: dish.currency,
        quantity: nextQuantity,
      };
      return existing ? current.map((entry) => entry.dishId === dish.id ? line : entry) : [...current, line];
    });
  }

  function changeQuantity(dishId: CartLine['dishId'], delta: number) {
    setLines((current) => {
      const existing = current.find((line) => line.dishId === dishId);
      if (!existing) return current;

      const quantity = existing.quantity + delta;
      if (quantity === 0) return current.filter((line) => line.dishId !== dishId);
      if (!isQuantity(quantity)) return current;
      return current.map((line) => line.dishId === dishId ? { ...line, quantity } : line);
    });
  }

  const amounts = new Map<CartLine['currency'], number>();
  let itemCount = 0;
  for (const { currency, unitPrice, quantity } of lines) {
    itemCount += quantity;
    if (unitPrice !== null) amounts.set(currency, (amounts.get(currency) ?? 0) + unitPrice * quantity);
  }

  const value: CartState = {
    lines,
    itemCount,
    subtotals: [...amounts].map(([currency, amount]) => ({ currency, amount })),
    addItem,
    increment: (dishId) => changeQuantity(dishId, 1),
    decrement: (dishId) => changeQuantity(dishId, -1),
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const cart = useContext(CartContext);
  if (!cart) throw new Error('useCart must be used inside CartProvider.');
  return cart;
}
