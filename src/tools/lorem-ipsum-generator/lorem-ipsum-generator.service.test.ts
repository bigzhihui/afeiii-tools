import { expect, it, vi } from 'vitest';
import { formatParagraphs, generateLoremIpsum } from './lorem-ipsum-generator.service';

it('respects an exact opening length and wraps existing paragraphs without changing words', () => {
  const text = generateLoremIpsum({ paragraphCount: 2, sentencePerParagraph: [1, 1], wordCount: [5, 5] });
  const lines = text.split('\n\n');
  expect(lines[0]).toBe('Lorem ipsum dolor sit amet.');
  expect(lines[1].split(' ')).toHaveLength(5);
  expect(formatParagraphs(text, true)).toBe(`<p>${lines[0]}</p>\n\n<p>${lines[1]}</p>`);
  expect(generateLoremIpsum({ paragraphCount: 0 })).toBe('');
  expect(generateLoremIpsum({ wordCount: [5, 3] })).toBe('');
});

it('includes the maximum in both ranges', () => {
  const random = vi.spyOn(Math, 'random').mockReturnValue(0.999);
  try {
    const text = generateLoremIpsum({ sentencePerParagraph: [1, 3], wordCount: [1, 4] });
    expect(text.split('. ')).toHaveLength(3);
    expect(text.split(' ')).toHaveLength(12);
  }
  finally {
    random.mockRestore();
  }
});
