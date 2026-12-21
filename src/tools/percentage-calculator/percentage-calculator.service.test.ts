import { expect, it } from 'vitest';
import { percentage } from './percentage-calculator.service';

it('distinguishes a zero result, an undefined ratio and an incomplete row', () => {
  expect(percentage('amount', '12.5', '240').value).toBe('30');
  expect(percentage('amount', '10', '3').value).toBe('0.3');
  expect(percentage('share', '0', '240').value).toBe('0');
  expect(percentage('share', '0', '0').error).toBe('zero');
  expect(percentage('change', '0', '12').error).toBe('zero');
  expect(percentage('change', '240', '210').value).toBe('-12.5');
  expect(percentage('change', '240', '').value).toBe('');
  expect(percentage('amount', '12%', '240').error).toBe('invalid');
  expect(percentage('share', '1e309', '1').value).toBe('');
});
