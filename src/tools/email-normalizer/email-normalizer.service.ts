import { normalizeEmail } from 'email-normalizer';

function validPart(part: string) {
  return part.length > 0 && part.length <= 64 && !part.startsWith('.') && !part.endsWith('.') && !part.includes('..');
}

function normalizeAddress(address: string) {
  const [local, domain] = address.toLowerCase().split('@');
  if (!domain || address.length > 254 || !validPart(local)
    || domain.split('.').some(label => !label || label.length > 63 || label.startsWith('-') || label.endsWith('-'))) {
    return '';
  }

  try {
    const normalized = normalizeEmail({ email: address });
    // Keep dots in Live addresses even though the library removes them.
    const name = domain === 'live.com' ? local.split('+')[0] : normalized.split('@')[0];
    return validPart(name) ? `${name}@${normalized.split('@')[1]}` : '';
  }
  catch {
    return '';
  }
}

export function normalizeList(input: string, deduplicate: boolean) {
  const invalid: number[] = [];
  const results: string[] = [];
  const seen = new Set<string>();
  input.split(/\r\n?|\n/).forEach((line, index) => {
    const address = line.trim();
    if (!address) {
      return;
    }
    const value = normalizeAddress(address);
    if (!value) {
      invalid.push(index + 1);
    }
    else if (!deduplicate || !seen.has(value)) {
      results.push(value);
      seen.add(value);
    }
  });
  return { invalid, results };
}
