import { getCountries, parsePhoneNumberFromString } from 'libphonenumber-js/max';
import type { CountryCode } from 'libphonenumber-js/types';

export function getDefaultCountryCode(locale: string): CountryCode {
  try {
    const region = new Intl.Locale(locale).maximize().region as CountryCode;
    if (getCountries().includes(region)) {
      return region;
    }
  }
  catch {
    // Older browsers may not support Intl.Locale.
  }
  return /^zh\b/i.test(locale) ? 'CN' : 'US';
}

export function parsePhone(input: string, defaultCountry: CountryCode) {
  const value = input.trim().replace(/^tel:(\+[\d.()\-]+)(?:;ext=(\d+))?$/i,
    (_, number, extension) => extension ? `${number} ext. ${extension}` : number);
  return parsePhoneNumberFromString(value, { defaultCountry, extract: false });
}
