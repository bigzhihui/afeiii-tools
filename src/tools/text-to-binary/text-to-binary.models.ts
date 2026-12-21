export function textToBinary(text: string, { separator = ' ' }: { separator?: string } = {}): string {
  const bytes = new TextEncoder().encode(text);
  return Array.from(bytes, byte => byte.toString(2).padStart(8, '0')).join(separator);
}

export function binaryToText(binary: string): string {
  const bits = binary.replace(/\s/g, '');
  if (/[^01]/.test(bits) || bits.length % 8) {
    throw new Error('Invalid binary string');
  }

  const bytes = new Uint8Array(bits.length / 8);
  for (let index = 0; index < bytes.length; index++) {
    bytes[index] = Number.parseInt(bits.slice(index * 8, index * 8 + 8), 2);
  }
  // Preserve an initial U+FEFF when converting pasted text back to a string.
  return new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(bytes);
}
