import { Base64 } from 'js-base64';

export { textToBase64, base64ToText, isValidBase64, removePotentialDataAndMimePrefix };

function textToBase64(str: string, { makeUrlSafe = false }: { makeUrlSafe?: boolean } = {}) {
  const encoded = Base64.encode(str);
  return makeUrlSafe ? makeUriSafe(encoded) : encoded;
}

function base64ToText(str: string, { makeUrlSafe = false }: { makeUrlSafe?: boolean } = {}) {
  const bytes = decodeBytes(str, makeUrlSafe);
  // Binary files are valid Base64 but must not be silently converted to replacement characters.
  return new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(bytes);
}

function removePotentialDataAndMimePrefix(str: string) {
  return str.replace(/^data:[^,]*;base64,/i, '');
}

function decodeBytes(str: string, urlSafe: boolean) {
  const input = removePotentialDataAndMimePrefix(str.trim()).replace(/[ \t\r\n]/g, '');
  const standard = urlSafe ? input.replace(/-/g, '+').replace(/_/g, '/') : input;
  const bytes = Base64.toUint8Array(standard);
  const encoded = Base64.fromUint8Array(bytes);
  // The library ignores stray characters. Compare against a canonical encoding in the requested alphabet.
  const expected = urlSafe ? encoded.replace(/\+/g, '-').replace(/\//g, '_') : encoded;
  if (input !== expected && !(urlSafe && input === expected.replace(/=+$/, ''))) {
    throw new Error('Incorrect base64 string');
  }
  return bytes;
}

function isValidBase64(str: string, { makeUrlSafe = false }: { makeUrlSafe?: boolean } = {}) {
  try {
    decodeBytes(str, makeUrlSafe);
    return true;
  }
  catch {
    return false;
  }
}

function makeUriSafe(encoded: string) {
  return encoded.replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
}
