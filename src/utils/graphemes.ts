/// <reference lib="es2022.intl" />

const segmenter = typeof Intl.Segmenter === 'function'
  ? new Intl.Segmenter(undefined, { granularity: 'grapheme' })
  : undefined;

export function graphemes(text: string) {
  return segmenter ? Array.from(segmenter.segment(text), part => part.segment) : Array.from(text);
}
