import { englishWordList, japaneseWordList, spanishWordList } from '@it-tools/bip39';
import { describe, expect, it } from 'vitest';
import { decodeMnemonic, encodeMnemonic, sizes } from './bip39-generator.service';

describe('BIP39 conversions', () => {
  it('matches the public all-zero examples for each supported length', () => {
    const endings = ['about', 'address', 'agent', 'admit', 'art'];
    sizes.forEach((bits, i) => {
      const hex = '0'.repeat(bits / 4);
      const words = 'abandon '.repeat(11 + 3 * i) + endings[i];
      expect(encodeMnemonic(hex, englishWordList)).toBe(words);
      expect(decodeMnemonic(words, englishWordList)).toBe(hex);
    });
  });

  it('normalizes pasted spacing and accents', () => {
    for (const list of [englishWordList, japaneseWordList, spanishWordList]) {
      const hex = '000102030405060708090a0b0c0d0e0f';
      const words = encodeMnemonic(hex, list);
      expect(decodeMnemonic(words.normalize('NFC').replace(/\s/g, '\n  '), list)).toBe(hex);
    }
  });

  it('rejects short entropy, non-hex input, unknown words and bad checksums', () => {
    expect(encodeMnemonic('0'.repeat(16), englishWordList)).toBe('');
    expect(encodeMnemonic('z'.repeat(32), englishWordList)).toBe('');
    expect(decodeMnemonic('abandon '.repeat(12), englishWordList)).toBe('');
    expect(decodeMnemonic(`${'abandon '.repeat(11)}xyzxyz`, englishWordList)).toBe('');
  });
});
