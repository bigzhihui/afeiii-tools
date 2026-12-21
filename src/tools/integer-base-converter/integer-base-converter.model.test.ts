import { describe, expect, it } from 'vitest';
import { convertBase } from './integer-base-converter.model';

describe('integer-base-converter', () => {
  it('accepts negative integers and matching prefixes without guessing the base', () => {
    expect(convertBase({ value: ' -0x2A ', fromBase: 16, toBase: 10 })).toBe('-42');
    expect(convertBase({ value: 'FF', fromBase: 16, toBase: 2 })).toBe('11111111');
    expect(convertBase({ value: '0B101', fromBase: 2, toBase: 8 })).toBe('5');
    expect(convertBase({ value: '0o755', fromBase: 8, toBase: 10 })).toBe('493');
    expect(convertBase({ value: '-0', fromBase: 10, toBase: 64 })).toBe('0');
  });

  it('preserves the case-sensitive alphabet above base 36', () => {
    expect(convertBase({ value: 'A', fromBase: 36, toBase: 10 })).toBe('10');
    expect(convertBase({ value: 'A', fromBase: 37, toBase: 10 })).toBe('36');
    expect(convertBase({ value: '+/', fromBase: 64, toBase: 10 })).toBe('4031');
    expect(convertBase({ value: '-4031', fromBase: 10, toBase: 64 })).toBe('-+/');
  });

  it('rejects missing digits, fractions and invalid bases', () => {
    for (const value of ['', ' ', '-', '-0x', 'G', '2.5']) {
      expect(() => convertBase({ value, fromBase: 16, toBase: 10 })).toThrow();
    }
    for (const base of [0, 1, 2.5, 65, Number.NaN]) {
      expect(() => convertBase({ value: '1', fromBase: base, toBase: 10 })).toThrow();
      expect(() => convertBase({ value: '1', fromBase: 10, toBase: base })).toThrow();
    }
  });

  describe('convertBase', () => {
    describe('when the input and target bases are between 2 and 64', () => {
      it('should convert integer between different bases', () => {
        expect(convertBase({ value: '0', fromBase: 2, toBase: 11 })).toEqual('0');
        expect(convertBase({ value: '0', fromBase: 5, toBase: 2 })).toEqual('0');
        expect(convertBase({ value: '0', fromBase: 10, toBase: 16 })).toEqual('0');
        expect(convertBase({ value: '10100101', fromBase: 2, toBase: 16 })).toEqual('a5');
        expect(convertBase({ value: '192654', fromBase: 10, toBase: 8 })).toEqual('570216');
        expect(convertBase({ value: 'zz', fromBase: 64, toBase: 10 })).toEqual('2275');
        expect(convertBase({ value: '42540766411283223938465490632011909384', fromBase: 10, toBase: 10 })).toEqual('42540766411283223938465490632011909384');
        expect(convertBase({ value: '42540766411283223938465490632011909384', fromBase: 10, toBase: 16 })).toEqual('20010db8000085a300000000ac1f8908');
        expect(convertBase({ value: '20010db8000085a300000000ac1f8908', fromBase: 16, toBase: 10 })).toEqual('42540766411283223938465490632011909384');
      });
    });
  });
});
