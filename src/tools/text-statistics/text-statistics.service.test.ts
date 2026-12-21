import { describe, expect, it } from 'vitest';
import { getStringSizeInBytes, getTextStatistics } from './text-statistics.service';

describe('text-statistics', () => {
  describe('getStringSizeInBytes', () => {
    it('should return the size of a string in bytes', () => {
      expect(getStringSizeInBytes('')).toEqual(0);
      expect(getStringSizeInBytes('a')).toEqual(1);
      expect(getStringSizeInBytes('aa')).toEqual(2);
      expect(getStringSizeInBytes('😀')).toEqual(4);
      expect(getStringSizeInBytes('aaaaaaaaaa')).toEqual(10);
    });
  });
});

describe('text counts', () => {
  it('separates Han characters, English words and grapheme clusters', () => {
    expect(getTextStatistics('你好 Hello world\n👩‍💻')).toEqual({
      characters: 16, han: 2, words: 2, codePoints: 18, lines: 2, bytes: 30,
    });
    expect(getTextStatistics('中文测试')).toMatchObject({ characters: 4, han: 4, words: 0, bytes: 12 });
    expect(getTextStatistics('甲😀乙')).toMatchObject({ characters: 3, han: 2, bytes: 10 });
    expect(getTextStatistics('e\u0301')).toMatchObject({ characters: 1, codePoints: 2 });
  });

  it('does not invent words at boundaries or on empty lines', () => {
    expect(getTextStatistics('')).toMatchObject({ lines: 0, words: 0, characters: 0 });
    expect(getTextStatistics('   \t \n')).toMatchObject({ words: 0, lines: 2 });
    expect(getTextStatistics('  we’re  here  \r\n...\r')).toMatchObject({ words: 2, lines: 3 });
  });
});
