import { describe, expect, it } from 'vitest';
import { convertTextToUnicode, convertUnicodeToText } from './text-to-unicode.service';

describe('text-to-unicode', () => {
  describe('convertTextToUnicode', () => {
    it('a text string is converted to unicode representation', () => {
      expect(convertTextToUnicode('A')).toBe('&#65;');
      expect(convertTextToUnicode('linke the string convert to unicode')).toBe('&#108;&#105;&#110;&#107;&#101;&#32;&#116;&#104;&#101;&#32;&#115;&#116;&#114;&#105;&#110;&#103;&#32;&#99;&#111;&#110;&#118;&#101;&#114;&#116;&#32;&#116;&#111;&#32;&#117;&#110;&#105;&#99;&#111;&#100;&#101;');
      expect(convertTextToUnicode('')).toBe('');
    });
  });

  it('uses a single decimal reference per code point and handles legacy pairs', () => {
    expect(convertTextToUnicode('中🙂')).toBe('&#20013;&#128578;');
    expect(convertUnicodeToText('&#20013;&#x1F642;')).toBe('中🙂');
    expect(convertUnicodeToText('&#55357;&#56898;')).toBe('🙂');
    expect(convertUnicodeToText('ID: &#X41;')).toBe('ID: A');
    expect(convertUnicodeToText(convertTextToUnicode(' 👩‍💻\n'))).toBe(' 👩‍💻\n');
  });

  it('rejects broken references, out-of-range values and unpaired surrogates', () => {
    for (const input of ['&#123', '&#xZZ;', '&#1114112;', '&#xD800;', '&#56898;']) {
      expect(() => convertUnicodeToText(input)).toThrow();
    }
  });

  describe('convertUnicodeToText', () => {
    it('an unicode string is converted to its text representation', () => {
      expect(convertUnicodeToText('&#65;')).toBe('A');
      expect(convertUnicodeToText('&#108;&#105;&#110;&#107;&#101;&#32;&#116;&#104;&#101;&#32;&#115;&#116;&#114;&#105;&#110;&#103;&#32;&#99;&#111;&#110;&#118;&#101;&#114;&#116;&#32;&#116;&#111;&#32;&#117;&#110;&#105;&#99;&#111;&#100;&#101;')).toBe('linke the string convert to unicode');
      expect(convertUnicodeToText('')).toBe('');
    });
  });
});
