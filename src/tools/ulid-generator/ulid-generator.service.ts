import { monotonicFactory } from 'ulid';

export function generateUlids(count: number) {
  const next = monotonicFactory();
  return Array.from({ length: count }, () => next());
}

export function formatUlids(ids: string[], format: string) {
  return ids.length && format === 'json' ? JSON.stringify(ids, null, 2) : ids.join('\n');
}
