import { natoAlphabet } from './text-to-nato-alphabet.constants';
import { graphemes } from '@/utils/graphemes';

export function textToNatoAlphabet({ text }: { text: string }) {
  return text.trim().split(/\r\n?|\n/).map(line =>
    line.trim().split(/\s+/).map(word =>
      graphemes(word).map(char => /^[a-z]$/i.test(char)
        ? natoAlphabet[char.toUpperCase().charCodeAt(0) - 65]
        : char).join(' ')).join('   ')).join('\n');
}
