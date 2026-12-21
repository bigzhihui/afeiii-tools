import { parseJson, stringifyJson } from '@/utils/json-integers';

export { getHeaders, convertArrayToCsv };

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

export function parseRows(text: string) {
  const value = parseJson(text);
  const rows: unknown[] = Array.isArray(value) ? value : [value];
  if (!rows.every(isRecord) || !rows.some(row => Object.keys(row).length > 0)) {
    return null;
  }
  return rows;
}

function getHeaders({ array }: { array: Record<string, unknown>[] }): string[] {
  const headers = new Set<string>();

  array.forEach(item => Object.keys(item).forEach(key => headers.add(key)));

  return Array.from(headers);
}

function serializeValue(value: unknown): string {
  if (value === undefined) {
    return '';
  }

  const text = typeof value === 'object' ? stringifyJson(value) : String(value);
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

function convertArrayToCsv({ array }: { array: Record<string, unknown>[] }): string {
  const headers = getHeaders({ array });

  const rows = array.map(item => headers.map(header => Object.prototype.hasOwnProperty.call(item, header) ? serializeValue(item[header]) : '').join(','));

  return [headers.map(serializeValue).join(','), ...rows].join('\n');
}
