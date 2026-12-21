export function convertTextToUnicode(text: string): string {
  return Array.from(text, char => `&#${char.codePointAt(0)};`).join('');
}

export function convertUnicodeToText(input: string): string {
  if (/&#(?!(?:\d+|[xX][\da-fA-F]+);)/.test(input)) {
    throw new Error('Invalid numeric reference');
  }

  const text = input.replace(/&#(\d+|[xX][\da-fA-F]+);/g, (_, digits: string) => {
    const value = /^x/i.test(digits) ? Number.parseInt(digits.slice(1), 16) : Number(digits);
    return String.fromCodePoint(value);
  });

  // Earlier versions encoded supplementary characters as two surrogate references.
  // Keep those pairs readable, but reject isolated halves.
  if (/\p{Surrogate}/u.test(text)) {
    throw new Error('Unpaired surrogate');
  }
  return text;
}
