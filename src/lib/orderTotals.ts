import type { OrderAmount } from '../types/order';

export function getOrderTotals(subtotals: readonly OrderAmount[], fee: OrderAmount | null): OrderAmount[] {
  const totals = new Map(subtotals.map(({ currency, amount }) => [currency, amount]));
  if (fee) totals.set(fee.currency, (totals.get(fee.currency) ?? 0) + fee.amount);
  return Array.from(totals, ([currency, amount]) => ({ currency, amount }));
}
