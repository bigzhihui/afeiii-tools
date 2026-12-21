import { type IWordList, mnemonicToEntropy } from '@it-tools/bip39';
import { SHA256, enc } from 'crypto-js';
import { convertHexToBin } from '../hash-text/hash-text.service';

export const sizes = [128, 160, 192, 224, 256];

// The bundled encoder caps hexadecimal input at 32 characters (12 words).
// Keep its word lists and decoder for all five BIP39 sizes.
export function encodeMnemonic(hex: string, list: IWordList) {
  if (!sizes.includes(hex.length * 4) || !/^[a-f0-9]+$/i.test(hex)) {
    return '';
  }
  const checksum = SHA256(enc.Hex.parse(hex)).toString();
  const bits = convertHexToBin(hex) + convertHexToBin(checksum).slice(0, hex.length / 8);
  const words = [];
  for (let i = 0; i < bits.length; i += 11) {
    words.push(list.words[Number.parseInt(bits.slice(i, i + 11), 2)]);
  }
  return words.join(list.spacer);
}

export function decodeMnemonic(value: string, list: IWordList) {
  const words = value.normalize('NFKD').trim().split(/\s+/);
  if (!sizes.includes(words.length * 32 / 3) || words.some(word => !list.words.includes(word))) {
    return '';
  }
  try {
    return mnemonicToEntropy(words.join(list.spacer), list);
  }
  catch {
    return '';
  }
}
