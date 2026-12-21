import { NIL, v1, v3, v4, v5, validate } from 'uuid';

export const versions = ['NIL', 'v1', 'v3', 'v4', 'v5'] as const;
export const namespaces = {
  DNS: v5.DNS,
  URL: v5.URL,
  OID: '6ba7b812-9dad-11d1-80b4-00c04fd430c8',
  X500: '6ba7b814-9dad-11d1-80b4-00c04fd430c8',
};

export function generateUuids(version: typeof versions[number], count: number, namespace: string, name: string) {
  if (version === 'NIL') {
    return NIL;
  }
  if (version === 'v3' || version === 'v5') {
    if (!name.trim() || !validate(namespace.trim())) {
      return '';
    }
    try {
      return (version === 'v3' ? v3 : v5)(name, namespace.trim());
    }
    catch {
      // A pasted name may contain an unpaired UTF-16 surrogate.
      return '';
    }
  }
  return Array.from({ length: count }, () => version === 'v1' ? v1() : v4()).join('\n');
}
