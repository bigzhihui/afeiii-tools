import { describe, expect, it } from 'vitest';
import { decodeValue, encodeValue } from './url-encoder.service';

describe('URL parameter values', () => {
  it('decodes literal plus signs and form spaces separately', () => {
    expect(decodeValue('C%2B%2B+17', false)).toBe('C+++17');
    expect(decodeValue('C%2B%2B+17', true)).toBe('C++ 17');
    expect(encodeValue('a+b ~', true)).toBe('a%2Bb+%7E');
    expect(encodeValue('a+b ~', false)).toBe('a%2Bb%20~');
  });

  it('preserves delimiters, whitespace and Unicode and reports incomplete escapes', () => {
    for (const form of [false, true]) {
      const raw = ' C++ 入门&练习=1\n';
      expect(decodeValue(encodeValue(raw, form), form)).toBe(raw);
      expect(() => decodeValue('%E5%85', form)).toThrow();
    }
  });
});
