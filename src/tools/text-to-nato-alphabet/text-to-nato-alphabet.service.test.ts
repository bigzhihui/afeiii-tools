import { expect, it } from 'vitest';
import { textToNatoAlphabet } from './text-to-nato-alphabet.service';

it('uses the NATO spellings for A and J and preserves non-letters', () => {
  expect(textToNatoAlphabet({ text: ' Aj-07 ' })).toBe('Alfa Juliett - 0 7');
  expect(textToNatoAlphabet({ text: 'xY z\r\n中👩‍💻' })).toBe('X-ray Yankee   Zulu\n中 👩‍💻');
  expect(textToNatoAlphabet({ text: '  \n' })).toBe('');
});
