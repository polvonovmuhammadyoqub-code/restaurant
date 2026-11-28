const numberFormat = new Intl.NumberFormat('uz-Latn-UZ');

export function formatPrice(price: number, currency: string | null) {
  const suffix = currency === 'UZS' ? 'so‘m' : currency;
  const amount = numberFormat.formatToParts(price)
    .map(({ type, value }) => type === 'group' ? '\u00a0' : value)
    .join('');
  return suffix ? `${amount} ${suffix}` : amount;
}
