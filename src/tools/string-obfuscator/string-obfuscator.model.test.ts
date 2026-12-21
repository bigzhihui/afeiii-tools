import { describe, expect, it } from 'vitest';
import { maskLines, obfuscateString } from './string-obfuscator.model';

describe('string-obfuscator model', () => {
  it('masks short rows instead of copying them unchanged', () => {
    expect(maskLines('DEMO12345678\r\n123456\nABCD EFGH', '4', '4', true)).toEqual({
      value: 'DEMO****5678\n******\n**** ****',
      notice: 'short',
    });
    expect(maskLines('👩‍💻hello🌱', '1', '1', true).value).toBe('👩‍💻*****🌱');
    expect(maskLines('A B C', '0', '0', false).value).toBe('*****');
    expect(maskLines('abc', '0', '4', true).value).toBe('***');
    expect(maskLines('  ', '1', '1', true).value).toBe('');
    for (const invalid of ['', '1.5', '-1', 'NaN']) {
      expect(maskLines('example', invalid, '1', true)).toEqual({ value: '', notice: 'invalid' });
    }
  });

  describe('obfuscateString', () => {
    it('the characters in the middle of the string are replaced by the replacement character', () => {
      expect(obfuscateString('1234567890')).toBe('1234******');
      expect(obfuscateString('1234567890', { replacementChar: 'x' })).toBe('1234xxxxxx');
      expect(obfuscateString('1234567890', { keepFirst: 5 })).toBe('12345*****');
      expect(obfuscateString('1234567890', { keepFirst: 0, keepLast: 5 })).toBe('*****67890');
      expect(obfuscateString('1234567890', { keepFirst: 5, keepLast: 5 })).toBe('1234567890');
      expect(obfuscateString('1234567890', { keepFirst: 2, keepLast: 2, replacementChar: 'x' })).toBe('12xxxxxx90');
    });

    it('by default, the spaces are kept, they can be removed with the keepSpace option', () => {
      expect(obfuscateString('12345 67890')).toBe('1234* *****');
      expect(obfuscateString('12345 67890', { keepSpace: false })).toBe('1234*******');
    });
  });
});
