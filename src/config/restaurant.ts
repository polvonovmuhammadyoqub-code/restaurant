import { importedMenu } from '../data/menu';
import { formatOrderPhone } from '../lib/orderPhone';

export const restaurant: {
  restaurantName: string;
  subtitle: string;
  description: string;
  phone: string | null;
  instagram: string | null;
  telegram: string | null;
  whatsapp: string | null;
  address: string | null;
  workingHours: string | null;
  mapUrl: string | null;
  coordinates: { lat: number; lng: number } | null;
} = {
  restaurantName: 'TAVRENO',
  subtitle: 'RESTAURANT',
  description: 'Yaxshi taom, iliq suhbat va bir dasturxon atrofidagi unutilmas lahzalar.',
  phone: '+998921985099',
  instagram: 'https://www.instagram.com/menu.yarat?bqrl=YjhpYmVvdHU1bWcw&utm_source=qr',
  telegram: null,
  whatsapp: null,
  address: importedMenu?.restaurant.address ?? null,
  workingHours: importedMenu?.restaurant.workingHours ?? null,
  mapUrl: null,
  coordinates: null,
};

export const restaurantPhoneHref = restaurant.phone ? `tel:${restaurant.phone}` : null;
export const restaurantPhoneDisplay = restaurant.phone ? formatOrderPhone(restaurant.phone) : null;

export const restaurantInstagramLink = restaurant.instagram ? {
  href: restaurant.instagram,
  target: '_blank',
  rel: 'noopener noreferrer',
} : null;
