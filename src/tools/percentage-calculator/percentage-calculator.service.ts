import { readDecimal } from '@/utils/decimal-input';

export function percentage(kind: 'amount' | 'share' | 'change', first: string, second: string) {
  const x = readDecimal(first);
  const y = readDecimal(second);
  if ((first.trim() && x === null) || (second.trim() && y === null)) {
    return { error: 'invalid', value: '' };
  }
  if ((kind === 'share' && y === 0) || (kind === 'change' && x === 0)) {
    return { error: 'zero', value: '' };
  }
  if (x === null || y === null) {
    return { error: '', value: '' };
  }

  const result = kind === 'amount' ? x / 100 * y : kind === 'share' ? 100 * x / y : (y - x) / x * 100;
  if (!Number.isFinite(result)) {
    return { error: 'invalid', value: '' };
  }

  // Remove tiny floating point tails without shortening recurring percentages.
  const rounded = Number(result.toPrecision(12));
  const close = Math.abs(rounded - result) <= Math.abs(result) * Number.EPSILON * 4;
  return { error: '', value: String(close ? rounded : result) };
}
