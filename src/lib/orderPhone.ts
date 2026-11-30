function nationalDigits(input: string) {
  const value = input.trim();
  if (!/^\+?[\d\s()-]*$/u.test(value)) return null;
  const digits = value.replace(/\D/gu, '');
  if (value.startsWith('+') || (digits.startsWith('998') && digits.length > 9)) {
    return digits.startsWith('998') ? digits.slice(3) : null;
  }
  return digits;
}

export function formatOrderPhone(input: string): string {
  const digits = nationalDigits(input);
  if (!digits || digits.length > 9) return input;
  const groups = [digits.slice(0, 2), digits.slice(2, 5), digits.slice(5, 7), digits.slice(7)];
  return ['+998', ...groups.filter(Boolean)].join(' ');
}

export function normalizeOrderPhone(input: string): string | null {
  const digits = nationalDigits(input);
  if (!digits || !/^[1-9]\d{8}$/u.test(digits) || /^(\d)\1{8}$/u.test(digits)) return null;
  return `+998${digits}`;
}
