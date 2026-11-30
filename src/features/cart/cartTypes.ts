import type { MenuDish } from '../../types/menu';

export type CartLine = {
  dishId: MenuDish['id'];
  name: MenuDish['name'];
  unitPrice: MenuDish['price'];
  currency: MenuDish['currency'];
  image?: MenuDish['image'];
  quantity: number;
};

export type CartSubtotal = {
  currency: CartLine['currency'];
  amount: number;
};

export type CartState = {
  lines: CartLine[];
  itemCount: number;
  subtotals: CartSubtotal[];
  addItem: (dish: MenuDish, quantity?: number) => void;
  increment: (dishId: CartLine['dishId']) => void;
  decrement: (dishId: CartLine['dishId']) => void;
  remove: (dishId: CartLine['dishId']) => void;
  clear: () => void;
};
