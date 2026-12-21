import { describe, expect, it } from 'vitest';
import { decodeSafeLinksURL } from './safelink-decoder.service';

describe('safelink-decoder', () => {
  describe('decodeSafeLinksURL', () => {
    const host = 'https://nam01.safelinks.protection.outlook.com/';
    it('decodes once and preserves the target query, escapes, plus signs and fragment', () => {
      const target = 'https://example.org/docs?name=A%20B&lang=zh+en#top';
      expect(decodeSafeLinksURL(` ${host}?data=demo&amp;url=${encodeURIComponent(target)} `)).toBe(target);
      expect(decodeSafeLinksURL('https://nam01.safelinks.protection.outlook.com/?url=https%3A%2F%2Fexample.org%2Fdocs%3Ftab%3Dapi%26lang%3Dzh&data=demo')).toBe('https://example.org/docs?tab=api&lang=zh');
    });

    it.each([
      'https://example.org/path.safelinks.protection.outlook.com/?url=https://example.org',
      'https://safelinks.protection.outlook.com.example.org/?url=https://example.org',
      host, `${host}?url=`, `${host}?url=not-a-url`, `${host}?url=ftp://example.org`,
      `${host}?url=https://example.org&url=https://example.com`,
      `${host}?url=https%3A%2F%2Fexample.org%2F%25xy`,
    ])('rejects invalid wrappers and ambiguous destinations (%s)', (value) => {
      expect(() => decodeSafeLinksURL(value)).toThrow();
    });

    describe('decode outlook safelink urls', () => {
      it('should decode basic safelink urls', () => {
        expect(decodeSafeLinksURL('https://aus01.safelinks.protection.outlook.com/?url=https%3A%2F%2Fwww.google.com%2Fsearch%3Fq%3Dsafelink%26rlz%3D1&data=05%7C02%7C%7C1ed07253975b46da1d1508dc3443752a%7C84df9e7fe9f640afb435aaaaaaaaaaaa%7C1%7C0%7C638442711583216725%7CUnknown%7CTWFpbGZsb3d8eyJWIjoiMC4wLjAwMDAiLCJQIjoiV2luMzIiLCJBTiI6Ik1haWwiLCJXVCI6Mn0%3D%7C0%7C%7C%7C&sdata=%2BQY0HBnnxfI7pzZoxzlhZdDvYu80LwQB0zUUjrffVnk%3D&reserved=0'))
          .toBe('https://www.google.com/search?q=safelink&rlz=1');
      });
      it('should decode encoded safelink urls', () => {
        expect(decodeSafeLinksURL('https://aus01.safelinks.protection.outlook.com/?url=https%3A%2F%2Fwww.google.com%2Fsearch%3Fq%3Dsafelink%26rlz%3D1&amp;data=05%7C02%7C%7C1ed07253975b46da1d1508dc3443752a%7C84df9e7fe9f640afb435aaaaaaaaaaaa%7C1%7C0%7C638442711583216725%7CUnknown%7CTWFpbGZsb3d8eyJWIjoiMC4wLjAwMDAiLCJQIjoiV2luMzIiLCJBTiI6Ik1haWwiLCJXVCI6Mn0%3D%7C0%7C%7C%7C&amp;sdata=%2BQY0HBnnxfI7pzZoxzlhZdDvYu80LwQB0zUUjrffVnk%3D&amp;reserved=0'))
          .toBe('https://www.google.com/search?q=safelink&rlz=1');
      });
      it('throw on not outlook safelink urls', () => {
        expect(() => decodeSafeLinksURL('https://google.com'))
          .toThrow('Invalid SafeLinks URL provided');
      });
    });
  });
});
