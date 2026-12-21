import { extensions, types } from 'mime-types';

export const mimeEntries = Object.entries(extensions);
const byType = new Map(mimeEntries);
const byExtension = new Map(Object.entries(types));

export function parseMediaType(input: string) {
  return input.trim().replace(/^content-type\s*:\s*/i, '').split(';', 1)[0].trim().toLowerCase();
}

export function parseExtension(input: string) {
  const path = input.trim().split(/[?#]/, 1)[0];
  const filename = path.slice(Math.max(path.lastIndexOf('/'), path.lastIndexOf('\\')) + 1);
  return filename.slice(filename.lastIndexOf('.') + 1).toLowerCase();
}

export function lookupExtensions(input: string) {
  return byType.get(parseMediaType(input))?.map(ext => `.${ext}`) ?? [];
}

export function lookupMime(input: string) {
  return byExtension.get(parseExtension(input)) ?? '';
}

export function suggestions(query: string, kind: 'mime' | 'extension') {
  if (!query) {
    return [];
  }
  const keys = kind === 'mime' ? byType.keys() : byExtension.keys();
  return Array.from(keys).filter(key => key.includes(query)).slice(0, 6);
}
