import { expect, it } from 'vitest';
import { getDefaultCountryCode, parsePhone } from './phone-parser-and-formatter.models';

it('resolves language scripts and uses the default country only for local numbers', () => {
  expect(getDefaultCountryCode('zh-Hans-CN')).toBe('CN');
  expect(getDefaultCountryCode('zh-Hant-TW')).toBe('TW');
  expect(getDefaultCountryCode('en-GB')).toBe('GB');
  expect(parsePhone('020 7946 0958', 'GB')?.number).toBe('+442079460958');
  const phone = parsePhone('+44 20 7946 0958', 'CN');
  expect(phone?.formatNational()).toBe('020 7946 0958');
  expect(phone?.getType()).toBe('FIXED_LINE');
});

it('keeps extensions outside E.164 and distinguishes length from validity', () => {
  const uri = 'tel:+12025550123;ext=17';
  expect(parsePhone('+1 202-555-0123 ext. 17', 'CN')?.format('RFC3966')).toBe(uri);
  expect(parsePhone(uri, 'GB')?.format('E.164')).toBe('+12025550123');
  expect(parsePhone(uri, 'GB')?.ext).toBe('17');
  expect(parsePhone('call +442079460958', 'GB')).toBeUndefined();
  expect(parsePhone('+1 200 555 0123', 'US')?.isPossible()).toBe(true);
  expect(parsePhone('+1 200 555 0123', 'US')?.isValid()).toBe(false);
});
