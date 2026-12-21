import { graphemes } from '@/utils/graphemes';

export function generateNumeronym(input: string) {
  return input.trim().replace(/\S+/g, (word) => {
    const letters = graphemes(word);
    return letters.length <= 3 ? word : `${letters[0]}${letters.length - 2}${letters.at(-1)}`;
  });
}
