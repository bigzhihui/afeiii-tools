import { expect, it } from 'vitest';
import { emojiCodes, normalizeQuery } from './emoji-picker.service';

it('keeps the joiner and every UTF-16 unit', () => {
  expect(emojiCodes('👩‍💻')).toEqual({ codePoints: '0x1f469 0x200d 0x1f4bb', unicode: '\\ud83d\\udc69\\u200d\\ud83d\\udcbb' });
  expect(emojiCodes('❤️').codePoints).toBe('0x2764 0xfe0f');
  expect(emojiCodes('🇨🇳').codePoints).toBe('0x1f1e8 0x1f1f3');
});

it('accepts code point notation and literal emoji', () => {
  expect(normalizeQuery(' U+1F469  U+200D U+1F4BB ')).toBe(emojiCodes('👩‍💻').codePoints);
  expect(normalizeQuery('❤️')).toBe('❤️');
});
