// Normalize only complete bytes. A lookup can use an OUI, while ULA requires all six bytes.
export function normalizeMac(input: string, mode: 'prefix' | 'lookup' | 'full') {
  const raw = input.trim().toUpperCase();
  if (mode === 'prefix' && !raw) {
    return '';
  }
  const value = mode === 'prefix' ? raw.replace(/[:.-]$/, '') : raw;
  if (!/^(?:[0-9A-F]{2}){1,6}$/.test(value)
    && !/^[0-9A-F]{2}([:. -])[0-9A-F]{2}(?:\1[0-9A-F]{2}){0,4}$/.test(value)
    && !/^[0-9A-F]{4}\.[0-9A-F]{4}\.[0-9A-F]{4}$/.test(value)) {
    return null;
  }
  const hex = value.replace(/[:. -]/g, '');
  if (mode === 'prefix') {
    return hex.length <= 10 ? hex : null;
  }
  return hex.length === 12 || (mode === 'lookup' && hex.length === 6) ? hex : null;
}

export function macKind(hex: string) {
  const first = Number.parseInt(hex.slice(0, 2), 16);
  if (first & 1) {
    return 'group';
  }
  return first & 2 ? 'local' : 'global';
}
