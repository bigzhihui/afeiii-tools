import { describe, expect, it } from 'vitest';
import { checkIban } from './iban-validator-and-parser.service';

describe('IBAN input', () => {
  it('keeps leading zeros while normalizing grouped examples', () => {
    expect(checkIban('de89-3704 0044 0532 0130 00')).toEqual({ valid: true, errors: [], iban: 'DE89370400440532013000' });
    expect(checkIban(' - ')).toBeUndefined();
  });
  it('distinguishes bad input from checksum failures', () => {
    expect(checkIban('DE89370400440532013001')?.errors).toEqual(['WrongIBANChecksum']);
    expect(checkIban('FR7630006060011234567890189')?.errors).toEqual(['WrongAccountBankBranchChecksum', 'WrongIBANChecksum']);
    for (const sample of ['DE89/37', 'ß', '0'.repeat(35)]) {
      expect(checkIban(sample)?.errors).toEqual(['invalidInput']);
    }
  });
});
