import { graphemes } from '@/utils/graphemes';

interface MaskOptions {
  replacementChar?: string
  keepFirst?: number
  keepLast?: number
  keepSpace?: boolean
}

function mask(chars: string[], { replacementChar = '*', keepFirst = 4, keepLast = 0, keepSpace = true }: MaskOptions) {
  return chars.map((char, i) => {
    if (i < keepFirst || i >= chars.length - keepLast || (keepSpace && char === ' ')) {
      return char;
    }
    return replacementChar;
  }).join('');
}

export function obfuscateString(text: string, options: MaskOptions = {}) {
  return mask(graphemes(text), options);
}

export function maskLines(text: string, first: string, last: string, keepSpace: boolean) {
  const counts = [first, last].map(value => Number(value));
  if (![first, last].every(value => /^\d+$/.test(value)) || !counts.every(Number.isSafeInteger)) {
    return { value: '', notice: 'invalid' };
  }

  const [keepFirst, keepLast] = counts;
  let notice = '';
  const value = text.split(/\r\n?|\n/).map((line) => {
    if (!line.trim()) {
      return '';
    }
    const chars = graphemes(line);
    const middle = chars.slice(keepFirst, chars.length - keepLast);
    // Never leave a row exposed when the retained ends meet or only spaces would be masked.
    if (keepFirst + keepLast >= chars.length || !middle.some(char => char.trim())) {
      notice = 'short';
      return mask(chars, { keepFirst: 0, keepSpace });
    }
    return mask(chars, { keepFirst, keepLast, keepSpace });
  }).join('\n');
  return { value: value.trim() ? value : '', notice };
}
