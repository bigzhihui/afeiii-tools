/// <reference lib="es2022.intl" />

export function getStringSizeInBytes(text: string) {
  return new TextEncoder().encode(text).buffer.byteLength;
}

const segmenter = typeof Intl.Segmenter === 'function'
  ? new Intl.Segmenter(undefined, { granularity: 'grapheme' })
  : undefined;

export function getTextStatistics(text: string) {
  let codePoints = 0;
  let han = 0;
  for (const point of text) {
    codePoints++;
    if (/\p{Script=Han}/u.test(point)) {
      han++;
    }
  }

  // A grapheme can contain multiple code points, e.g. a ZWJ emoji.
  let characters = 0;
  if (segmenter) {
    for (const _ of segmenter.segment(text)) {
      characters++;
    }
  }

  return {
    characters: segmenter ? characters : null,
    han,
    words: text.match(/[a-z]+(?:['’][a-z]+)*/gi)?.length ?? 0,
    codePoints,
    lines: text === '' ? 0 : (text.match(/\r\n|\r|\n/g)?.length ?? 0) + 1,
    bytes: getStringSizeInBytes(text),
  };
}
