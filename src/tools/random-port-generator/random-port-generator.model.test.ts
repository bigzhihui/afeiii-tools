import { expect, it, vi } from 'vitest';
import { generatePort } from './random-port-generator.model';

it('includes both endpoints and accepts a single candidate', () => {
  const random = vi.spyOn(Math, 'random');
  try {
    random.mockReturnValue(0);
    expect(generatePort()).toBe(1024);
    random.mockReturnValue(1 - Number.EPSILON);
    expect(generatePort()).toBe(65535);
    expect(generatePort(52000, 52010)).toBe(52010);
    expect(generatePort(65535, 65535)).toBe(65535);
  }
  finally {
    random.mockRestore();
  }
});

it.each([[1023, 5000], [1024, 65536], [2222, 1111], [3333.1, 3334], [Number.NaN, 3000]])('rejects %s to %s', (min, max) => {
  expect(generatePort(min, max)).toBeNull();
});
