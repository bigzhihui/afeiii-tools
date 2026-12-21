import { expect, it } from 'vitest';
import { macKind, normalizeMac } from './macAddress';

it('accepts the same full address in common notations and validates every byte', () => {
  for (const input of [' 20:37:06:12:34:56 ', '20-37-06-12-34-56', '20.37.06.12.34.56', '2037.0612.3456', '203706123456', '20 37 06 12 34 56']) {
    expect(normalizeMac(input, 'full')).toBe('203706123456');
  }
  for (const input of ['20:37:06:xx', '20:37:06:12', '20:37:06:12:34', '20370612345', '20-37:06', '203706xx']) {
    expect(normalizeMac(input, 'lookup')).toBeNull();
  }
  expect(normalizeMac('20:37:06', 'lookup')).toBe('203706');
  expect(normalizeMac('20:37:06', 'full')).toBeNull();
  expect(normalizeMac('02:ab:', 'prefix')).toBe('02AB');
  expect(normalizeMac('02:ab:c', 'prefix')).toBeNull();
  expect(normalizeMac('203706123456', 'prefix')).toBeNull();
  expect(normalizeMac('', 'prefix')).toBe('');
  expect(macKind('203706')).toBe('global');
  expect(macKind('02ABCD')).toBe('local');
  expect(macKind('FFFFFFFFFFFF')).toBe('group');
});
