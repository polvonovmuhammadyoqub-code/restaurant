import { importedMenu } from '../data/menu';

export const restaurant: {
  restaurantName: string;
  subtitle: string;
  description: string;
  phone: string | null;
  instagram: string | null;
  address: string | null;
  workingHours: string | null;
  mapUrl: string | null;
} = {
  restaurantName: 'SOFRA',
  subtitle: 'RESTAURANT',
  description: 'Yaxshi taom, iliq suhbat va bir dasturxon atrofidagi unutilmas lahzalar.',
  phone: importedMenu?.restaurant.phone ?? null,
  instagram: importedMenu?.restaurant.instagram ?? null,
  address: importedMenu?.restaurant.address ?? null,
  workingHours: importedMenu?.restaurant.workingHours ?? null,
  mapUrl: null,
};
