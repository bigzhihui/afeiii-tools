import { AES, RC4, Rabbit, TripleDES, enc } from 'crypto-js';

const ciphers = { AES, TripleDES, Rabbit, RC4 };
export type Cipher = keyof typeof ciphers;
export const algorithms = Object.keys(ciphers) as Cipher[];

// Preserve the existing CryptoJS passphrase format. The envelope has a salt
// but no authentication tag, so a readable result is not proof of integrity.
export function transformText(decrypt: boolean, input: string, password: string, algorithm: Cipher) {
  if (!input || !password) {
    return '';
  }
  if (!decrypt) {
    return ciphers[algorithm].encrypt(input, password).toString();
  }

  const value = input.replace(/\s/g, '');
  if (!/^[A-Za-z0-9+/]+={0,2}$/.test(value) || value.length % 4 !== 0) {
    return '';
  }
  const bytes = enc.Base64.parse(value);
  const payload = bytes.sigBytes - 16;
  const block = algorithm === 'AES' ? 16 : algorithm === 'TripleDES' ? 8 : 1;
  if (payload <= 0 || payload % block !== 0 || bytes.toString(enc.Base64) !== value
    || bytes.words[0] !== 0x53616C74 || bytes.words[1] !== 0x65645F5F) {
    return '';
  }
  return ciphers[algorithm].decrypt(value, password).toString(enc.Utf8);
}
