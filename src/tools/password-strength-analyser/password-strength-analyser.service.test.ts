import { describe, expect, it } from 'vitest';
import { getCharsetLength, getPasswordCrackTimeEstimation } from './password-strength-analyser.service';

describe('password-strength-analyser-and-crack-time-estimation', () => {
  it('does not present ASCII estimates for empty or unsupported inputs', () => {
    for (const password of ['', '中文', '🔑']) {
      expect(getPasswordCrackTimeEstimation({ password }).supported).toBe(false);
    }
    expect(getPasswordCrackTimeEstimation({ password: '🔑' }).passwordLength).toBe(1);
    expect(getCharsetLength({ password: 'a b' })).toBe(27);
  });

  it('localizes results and handles display overflow', () => {
    expect(getPasswordCrackTimeEstimation({ password: 'a', chinese: true }).crackDurationFormatted).toContain('毫秒');
    expect(getPasswordCrackTimeEstimation({ password: 'a'.repeat(300) }).crackDurationFormatted).toContain('range');
  });

  describe('getCharsetLength', () => {
    describe('computes the charset length of a given password', () => {
      it('the charset length is 26 when the password is only lowercase characters', () => {
        expect(getCharsetLength({ password: 'abcdefghijklmnopqrstuvwxyz' })).toBe(26);
      });
      it('the charset length is 26 when the password is only uppercase characters', () => {
        expect(getCharsetLength({ password: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ' })).toBe(26);
      });
      it('the charset length is 10 when the password is only digits', () => {
        expect(getCharsetLength({ password: '0123456789' })).toBe(10);
      });
      it('the charset length is 32 when the password is only special characters', () => {
        expect(getCharsetLength({ password: '-_(' })).toBe(32);
      });
      it('the charset length is 0 when the password is empty', () => {
        expect(getCharsetLength({ password: '' })).toBe(0);
      });

      it('the charset length is 36 when the password is lowercase characters and digits', () => {
        expect(getCharsetLength({ password: 'abcdefghijklmnopqrstuvwxyz0123456789' })).toBe(36);
      });
      it('the charset length is 94 when the password is lowercase characters, uppercase characters, digits and special characters', () => {
        expect(getCharsetLength({ password: 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-_(' })).toBe(94);
      });
    });
  });
});
