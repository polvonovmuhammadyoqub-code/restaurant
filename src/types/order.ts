export type OrderType = 'delivery' | 'pickup';

export type OrderAmount = {
  amount: number;
  currency: string | null;
};

export type CustomerInfo = {
  name: string;
  phone: string;
};

export type DeliveryInfo = {
  address: string;
  landmark: string;
};

export type OrderDraft = {
  type: OrderType;
  customer: CustomerInfo;
  delivery: DeliveryInfo | null;
  note: string;
};
