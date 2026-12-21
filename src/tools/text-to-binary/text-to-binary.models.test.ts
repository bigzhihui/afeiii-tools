import { describe, expect, it } from 'vitest';
import { binaryToText, textToBinary } from './text-to-binary.models';

describe('text-to-binary', () => {
  describe('textToBinary', () => {
    it('a text string is converted to its ascii binary representation', () => {
      expect(textToBinary('A')).toBe('01000001');
      expect(textToBinary('hello')).toBe('01101000 01100101 01101100 01101100 01101111');
      expect(textToBinary('')).toBe('');
    });
    it('the separator between octets can be changed', () => {
      expect(textToBinary('hello', { separator: '' })).toBe('0110100001100101011011000110110001101111');
    });
  });

  describe('binaryToText', () => {
    it('an ascii binary string is converted to its text representation', () => {
      expect(binaryToText('01101000 01100101 01101100 01101100 01101111')).toBe('hello');
      expect(binaryToText('01000001')).toBe('A');
      expect(binaryToText('')).toBe('');
    });

    it('ignores whitespace but never drops other characters or invalid bytes', () => {
      expect(binaryToText('  01000 001\n')).toBe('A');
      expect(() => binaryToText('01000001garbage')).toThrow();
      expect(() => binaryToText('11111111')).toThrow();
      expect(() => binaryToText('11100100')).toThrow();
    });

    it('uses UTF-8 and preserves Chinese, emoji, spaces and a leading BOM', () => {
      expect(textToBinary('A中')).toBe('01000001 11100100 10111000 10101101');
      for (const value of ['中🙂', '  \n', '\uFEFFtext', '👩‍💻', '']) {
        expect(binaryToText(textToBinary(value))).toBe(value);
      }
    });

    it('throws an error if the given binary string has no complete octet', () => {
      expect(() => binaryToText('010000011')).toThrow('Invalid binary string');
      expect(() => binaryToText('1')).toThrow('Invalid binary string');
    });
  });
});
