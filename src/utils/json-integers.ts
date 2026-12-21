import JSON5 from 'json5';
import { ConversionError } from './conversion-error';

function finiteValue(key: string, value: unknown) {
  if (typeof value === 'number' && !Number.isFinite(value)) {
    throw new ConversionError('nonFinite', key);
  }
  return value;
}

// A marker must be absent from decoded strings too (including escaped keys).
function unusedPrefix(json: string) {
  let prefix = '__integer_';
  while (json.includes(prefix)) {
    prefix += prefix;
  }
  return prefix;
}

// JSON5 validates the original grammar. Only re-read inputs that could contain
// a large integer. Skip strings, comments, fractions and exponents as a whole.
const tokens = /"(?:\\[\s\S]|[^"\\])*"|'(?:\\[\s\S]|[^'\\])*'|\/\/[^\r\n\u2028\u2029]*|\/\*[\s\S]*?\*\/|[+-]?(?:0x[\da-f]+|(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?)/gi;

export function parseJson(text: string): unknown {
  if (!/\d{16}|0x[\da-f]{14}/i.test(text)) {
    return JSON5.parse<unknown>(text, finiteValue);
  }

  // A long integer may overflow Number before it is restored as a bigint.
  // Check for non-finite values only after replacing the integer tokens.
  const parsed = JSON5.parse<unknown>(text);
  const prefix = unusedPrefix(JSON.stringify(parsed));
  const protectedText = text.replace(tokens, (token, offset: number) => {
    // Digits may also be part of an unquoted JSON5 property name.
    if (offset > 0 && /[\p{ID_Continue}$\\]/u.test(text[offset - 1])) {
      return token;
    }
    if (!/^[+-]?(?:\d{16,}|0x[\da-f]{14,})$/i.test(token) || Number.isSafeInteger(Number(token))) {
      return token;
    }

    const magnitude = BigInt(token.replace(/^[+-]/, ''));
    return JSON.stringify(prefix + (token.startsWith('-') ? -magnitude : magnitude).toString());
  });

  return JSON5.parse<unknown>(protectedText, (key, value) =>
    typeof value === 'string' && value.startsWith(prefix) ? BigInt(value.slice(prefix.length)) : finiteValue(key, value));
}

export function stringifyJson(value: unknown, indent = 0): string {
  // JSON.stringify cannot emit bigint. Use a collision-free quoted marker on
  // older browsers as well, then restore only the integer tokens we inserted.
  let hasBigInt = false;
  const json = JSON.stringify(value, (key, item) => {
    if (typeof item === 'bigint') {
      hasBigInt = true;
      return null;
    }
    return finiteValue(key, item);
  }, indent);
  if (!hasBigInt) {
    return json;
  }

  const prefix = unusedPrefix(json);
  return JSON.stringify(value, (_, item) => typeof item === 'bigint' ? prefix + item.toString() : item, indent)
    .replace(new RegExp(`"${prefix}(-?\\d+)"`, 'g'), '$1');
}
