export type RestaurantInfo = {
  name: string;
  description: string | null;
  image: string | null;
  phone: string | null;
  instagram: string | null;
  address: string | null;
  workingHours: string | null;
};

export type MenuCategory = {
  id: string;
  name: string;
  order: number;
};

export type MenuDish = {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  price: number | null;
  oldPrice: number | null;
  currency: string | null;
  image: string | null;
  weight: string | null;
  calories?: string | null;
  ingredients: string | null;
  categoryId: string;
  available: boolean | null;
  sourceId: string | null;
};

export type MenuData = {
  restaurant: RestaurantInfo;
  categories: MenuCategory[];
  dishes: MenuDish[];
};
