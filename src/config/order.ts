import type { OrderAmount } from '../types/order';
import { restaurant } from './restaurant';

export const orderConfig: {
  deliveryEnabled: boolean;
  pickupEnabled: boolean;
  deliveryFee: OrderAmount | null;
  pickupAddress: string | null;
  contact: {
    phone: string | null;
    telegramUrl: string | null;
    whatsappUrl: string | null;
  };
} = {
  deliveryEnabled: true,
  pickupEnabled: true,
  deliveryFee: null,
  pickupAddress: null,
  contact: {
    phone: restaurant.phone,
    telegramUrl: restaurant.telegram,
    whatsappUrl: restaurant.whatsapp,
  },
};
