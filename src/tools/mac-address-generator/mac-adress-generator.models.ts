import _ from 'lodash';

export { splitPrefix, generateRandomMacAddress };

function splitPrefix(prefix: string): string[] {
  const base = prefix.match(/[^0-9a-f]/i) === null ? prefix.match(/.{1,2}/g) ?? [] : prefix.split(/[^0-9a-f]/i);

  return base.filter(Boolean).map(byte => byte.padStart(2, '0'));
}

function generateRandomMacAddress({ prefix: rawPrefix = '', separator = ':', getRandomByte = () => _.random(0, 255).toString(16).padStart(2, '0') }: { prefix?: string; separator?: string; getRandomByte?: () => string } = {}) {
  const prefix = splitPrefix(rawPrefix);

  const randomBytes = _.times(6 - prefix.length, getRandomByte);
  const bytes = [...prefix, ...randomBytes];

  return bytes.join(separator);
}

export function generateBatch(prefix: string, count: number) {
  const addresses = new Set<string>();
  if (!/^(?:[\dA-F]{2}){0,5}$/i.test(prefix) || !Number.isInteger(count) || count < 1 || count > 100) {
    return [];
  }
  for (let i = 0; i < count; i++) {
    let address = generateRandomMacAddress({ prefix, separator: '' }).toUpperCase();
    if (!prefix) {
      const first = (Number.parseInt(address.slice(0, 2), 16) & 0xFC) | 2;
      address = first.toString(16).padStart(2, '0').toUpperCase() + address.slice(2);
    }
    // At least one byte is free, so even a 100-row batch can always find a spare value.
    while (addresses.has(address)) {
      const next = (Number.parseInt(address.slice(-2), 16) + 1) % 256;
      address = address.slice(0, -2) + next.toString(16).padStart(2, '0').toUpperCase();
    }
    addresses.add(address);
  }
  return [...addresses];
}

export function formatBatch(addresses: string[], separator: string, lowercase: boolean) {
  const text = addresses.map(address => address.match(/../g)?.join(separator)).join('\n');
  return lowercase ? text.toLowerCase() : text;
}
