const alphabet = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ+/';

const prefixes: Record<number, string> = { 2: '0b', 8: '0o', 16: '0x' };

export function isBase(base: number) {
  return Number.isInteger(base) && base >= 2 && base <= alphabet.length;
}

export function parseInteger(value: string, fromBase: number) {
  if (!isBase(fromBase)) {
    throw new RangeError('Invalid input base');
  }

  const input = value.trim();
  const negative = input.startsWith('-');
  let digits = negative ? input.slice(1) : input;
  const prefix = prefixes[fromBase];
  if (prefix && digits.slice(0, 2).toLowerCase() === prefix) {
    digits = digits.slice(2);
  }
  if (!digits) {
    throw new Error('Missing digits');
  }

  // Above base 36, uppercase letters are separate digits.
  if (fromBase <= 36) {
    digits = digits.replace(/[A-Z]/g, letter => letter.toLowerCase());
  }
  const radix = BigInt(fromBase);
  let result = 0n;
  for (const char of digits) {
    const index = alphabet.indexOf(char);
    if (index < 0 || index >= fromBase) {
      throw new Error(`Invalid digit "${char}" for base ${fromBase}.`);
    }
    result = result * radix + BigInt(index);
  }
  return negative ? -result : result;
}

export function formatInteger(value: bigint, toBase: number) {
  if (!isBase(toBase)) {
    throw new RangeError('Invalid output base');
  }
  if (toBase <= 36) {
    return value.toString(toBase);
  }

  const radix = BigInt(toBase);
  const reversed = [];
  let remaining = value < 0n ? -value : value;
  do {
    reversed.push(alphabet[Number(remaining % radix)]);
    remaining /= radix;
  } while (remaining);
  return (value < 0n ? '-' : '') + reversed.reverse().join('');
}

export function convertBase({ value, fromBase, toBase }: { value: string; fromBase: number; toBase: number }) {
  return formatInteger(parseInteger(value, fromBase), toBase);
}
