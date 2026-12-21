import type { lib } from 'crypto-js';
import { SHA3, enc } from 'crypto-js';

export type Encoding = 'Hex' | 'Bin' | 'Base64' | 'Base64url';

export function normalizeEncoding(value: string): Encoding {
  return value === 'Bin' || value === 'Base64' || value === 'Base64url' ? value : 'Hex';
}

// CryptoJS exposes Keccak under the name SHA3. Keep the original digest
// and make its variant explicit in the UI.
export function keccak512(text: string) {
  return SHA3(text, { outputLength: 512 });
}

export function formatDigest(words: lib.WordArray, encoding: Encoding) {
  return encoding === 'Bin' ? convertHexToBin(words.toString(enc.Hex)) : words.toString(enc[encoding]);
}

export function convertHexToBin(hex: string) {
  return hex
    .trim()
    .split('')
    .map(byte => Number.parseInt(byte, 16).toString(2).padStart(4, '0'))
    .join('');
}
