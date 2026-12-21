import { describe, expect, it } from 'vitest';
import { generateNumeronym } from './numeronym-generator.service';

describe('numeronym-generator service', () => {
  describe('generateNumeronym', () => {
    it('ignores surrounding spaces and treats each token separately', () => {
      expect(generateNumeronym('  internationalization  accessibility ')).toBe('i18n  a11y');
      expect(generateNumeronym('  ')).toBe('');
      expect(generateNumeronym('Kubernetes')).toBe('K8s');
    });
    it('keeps graphemes intact when counting and taking the endpoints', () => {
      expect(generateNumeronym('🌱abc👩‍💻')).toBe('🌱3👩‍💻');
      expect(generateNumeronym('cafe\u0301')).toBe('c2e\u0301');
    });

    it('a numeronym of a word is the first letter, the number of letters between the first and the last letter, and the last letter', () => {
      expect(generateNumeronym('internationalization')).toBe('i18n');
      expect(generateNumeronym('accessibility')).toBe('a11y');
      expect(generateNumeronym('localization')).toBe('l10n');
    });
    it('a numeronym of a word with 3 letters is the word itself', () => {
      expect(generateNumeronym('abc')).toBe('abc');
    });
  });
});
