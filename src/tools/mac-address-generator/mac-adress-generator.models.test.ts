import { describe, expect, it } from 'vitest';
import { formatBatch, generateBatch, generateRandomMacAddress, splitPrefix } from './mac-adress-generator.models';

describe('mac-adress-generator models', () => {
  it('keeps a batch unique even with one free byte, and preserves values when reformatting', () => {
    const batch = generateBatch('02ABCDEF00', 100);
    expect(new Set(batch).size).toBe(100);
    expect(batch.every(mac => /^02ABCDEF00[0-9A-F]{2}$/.test(mac))).toBe(true);
    expect(formatBatch(batch, '-', true).replace(/-/g, '').toUpperCase()).toBe(batch.join('\n'));
    expect(generateBatch('', 100).every(mac => /^[0-9A-F][26AE]/.test(mac))).toBe(true);
    expect(generateBatch('020304050607', 2)).toEqual([]);
    expect(generateBatch('', 101)).toEqual([]);
  });

  describe('splitPrefix', () => {
    it('a mac address prefix is splitted around non hex characters', () => {
      expect(splitPrefix('')).toEqual([]);
      expect(splitPrefix('01')).toEqual(['01']);
      expect(splitPrefix('01:')).toEqual(['01']);
      expect(splitPrefix('01:23')).toEqual(['01', '23']);
      expect(splitPrefix('01-23')).toEqual(['01', '23']);
    });

    it('when a prefix contains only hex characters, they are grouped by 2', () => {
      expect(splitPrefix('0123')).toEqual(['01', '23']);
      expect(splitPrefix('012345')).toEqual(['01', '23', '45']);
      expect(splitPrefix('0123456')).toEqual(['01', '23', '45', '06']);
    });
  });

  describe('generateRandomMacAddress', () => {
    const createRandomByteGenerator = () => {
      let i = 0;
      return () => (i++).toString(16).padStart(2, '0');
    };

    it('generates a random mac address', () => {
      expect(generateRandomMacAddress({ getRandomByte: createRandomByteGenerator() })).toBe('00:01:02:03:04:05');
    });

    it('generates a random mac address with a prefix', () => {
      expect(generateRandomMacAddress({ prefix: 'ff:ee:aa', getRandomByte: createRandomByteGenerator() })).toBe('ff:ee:aa:00:01:02');
      expect(generateRandomMacAddress({ prefix: 'ff:ee:a', getRandomByte: createRandomByteGenerator() })).toBe('ff:ee:0a:00:01:02');
    });

    it('generates a random mac address with a prefix and a different separator', () => {
      expect(generateRandomMacAddress({ prefix: 'ff-ee-aa', separator: '-', getRandomByte: createRandomByteGenerator() })).toBe('ff-ee-aa-00-01-02');
      expect(generateRandomMacAddress({ prefix: 'ff:ee:aa', separator: '-', getRandomByte: createRandomByteGenerator() })).toBe('ff-ee-aa-00-01-02');
      expect(generateRandomMacAddress({ prefix: 'ff-ee:aa', separator: '-', getRandomByte: createRandomByteGenerator() })).toBe('ff-ee-aa-00-01-02');
      expect(generateRandomMacAddress({ prefix: 'ff ee:aa', separator: '-', getRandomByte: createRandomByteGenerator() })).toBe('ff-ee-aa-00-01-02');
    });
  });
});
