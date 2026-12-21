import { describe, expect, it } from 'vitest';
import { algorithms, transformText } from './encryption.service';

describe('CryptoJS text compatibility', () => {
  it.each(algorithms)('preserves Unicode and spaces with %s', (algorithm) => {
    const text = '  示例\nLocal demo  ';
    const encrypted = transformText(false, text, 'local demo', algorithm);
    expect(encrypted.startsWith('U2FsdGVkX1')).toBe(true);
    expect(transformText(true, `${encrypted}\n`, 'local demo', algorithm)).toBe(text);
  });
  it('reads the original AES demo', () => {
    expect(transformText(true, 'U2FsdGVkX1/EC3+6P5dbbkZ3e1kQ5o2yzuU0NHTjmrKnLBEwreV489Kr0DIB+uBs', 'my secret key', 'AES')).toBe('Lorem ipsum dolor sit amet');
  });
  it('rejects missing passphrases, missing salt and incomplete data', () => {
    expect(transformText(false, 'demo', '', 'AES')).toBe('');
    for (const input of ['!', 'AAAA', 'U2FsdGVkX19hYmNkZWZnaA==', 'U2FsdGVkX19hYmNkZWZnaDE=']) {
      expect(transformText(true, input, 'demo', 'AES')).toBe('');
    }
  });
});
