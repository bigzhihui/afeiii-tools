import { ValidationErrorsIBAN, validateIBAN } from 'ibantools';

export function checkIban(input: string) {
  const compact = input.replace(/[\s-]/g, '');
  if (!compact) {
    return;
  }
  if (/[^a-z0-9]/i.test(compact) || compact.length > 34) {
    return { iban: '', valid: false, errors: ['invalidInput'] };
  }

  const iban = compact.toUpperCase();
  const { valid, errorCodes } = validateIBAN(iban);
  return { iban, valid, errors: errorCodes.map(code => ValidationErrorsIBAN[code]) };
}
