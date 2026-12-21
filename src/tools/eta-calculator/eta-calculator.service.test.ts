import { expect, it } from 'vitest';
import { estimate, formatMsDuration } from './eta-calculator.service';

const start = '2026-04-15T23:50';
it('uses local time across midnight and shows fractional seconds', () => {
  expect(estimate('186', '3', '5', 60000, start)).toEqual({ duration: 18600000, end: '2026-04-16 05:00:00' });
  expect(estimate('1', '2', '1', 1000, start).end).toBe('2026-04-15 23:50:00.500');
  expect(estimate('0', '2', '1', 1000, start).duration).toBe(0);
  expect(formatMsDuration(0, 'zh')).toBe('0 毫秒');
  expect(formatMsDuration(18600000, 'zh')).toContain('小时');
  expect(formatMsDuration(18600000, 'en')).toBe('5 hours 10 minutes');
});

it('does not format invalid dates or unusable rates', () => {
  expect(estimate('3', '0', '1', 1000, start).error).toBe('invalid');
  expect(estimate('3', '1', '', 1000, start).error).toBe('invalid');
  expect(estimate('3', '1', '2', 1000, '').error).toBe('invalidDate');
  expect(estimate('1e20', '1', '1', 1, start).error).toBe('tooLarge');
});
