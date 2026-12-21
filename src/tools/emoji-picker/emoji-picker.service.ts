export function emojiCodes(emoji: string) {
  return {
    codePoints: Array.from(emoji, char => `0x${char.codePointAt(0)?.toString(16)}`).join(' '),
    unicode: emoji.split('').map(unit => `\\u${unit.charCodeAt(0).toString(16).padStart(4, '0')}`).join(''),
  };
}

export function normalizeQuery(value: string) {
  const query = value.trim().toLowerCase();
  if (/^(?:(?:u\+|0x)[\da-f]{1,6}\s*)+$/.test(query)) {
    return query.replace(/(?:u\+|0x)([\da-f]+)/g, (_, hex) => `0x${Number.parseInt(hex, 16).toString(16)}`).replace(/\s+/g, ' ');
  }
  return query;
}
