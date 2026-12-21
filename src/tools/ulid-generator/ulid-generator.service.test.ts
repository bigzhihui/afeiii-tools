import { expect, it } from 'vitest';
import { formatUlids, generateUlids } from './ulid-generator.service';

it('renders the same ordered batch as individual lines and as JSON', () => {
  const ids = generateUlids(100);
  expect(new Set(ids).size).toBe(100);
  expect([...ids].sort()).toEqual(ids);
  expect(formatUlids(ids, 'raw').split('\n')).toEqual(JSON.parse(formatUlids(ids, 'json')));
  expect(formatUlids([], 'json')).toBe('');
});
