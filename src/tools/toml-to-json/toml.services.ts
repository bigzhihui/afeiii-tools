import { parse, stringify } from 'smol-toml';
import { isScalar, parseDocument, stringify as stringifyYaml, visit } from 'yaml';
import { ConversionError } from '@/utils/conversion-error';
import { parseJson, stringifyJson } from '@/utils/json-integers';

// TOML has no null. Its writer would skip the field or drop an array entry.
// Follow the current path only, since YAML can reuse a mapping in several places.
function checkValues(value: unknown, field = '', parents = new Set<object>()) {
  if (value === null) {
    throw new ConversionError('nullValue', field);
  }
  if (typeof value === 'number' && !Number.isFinite(value)) {
    throw new ConversionError('nonFinite', field);
  }
  if (typeof value !== 'object' || value instanceof Date) {
    return;
  }
  if (parents.has(value)) {
    throw new ConversionError('cycle', field);
  }
  parents.add(value);
  for (const [key, child] of Object.entries(value)) {
    const path = Array.isArray(value) ? `${field}[${key}]` : field ? `${field}.${key}` : key;
    checkValues(child, path, parents);
  }
  parents.delete(value);
}

function toToml(data: unknown) {
  if (!data || typeof data !== 'object' || Array.isArray(data) || !Object.keys(data).length) {
    throw new ConversionError('table');
  }
  checkValues(data);
  return stringify(data).trim();
}

export function jsonToToml(input: string) {
  return toToml(parseJson(input));
}

export function yamlToToml(input: string) {
  const doc = parseDocument(input, { intAsBigInt: true, merge: true });
  if (doc.errors.length || doc.warnings.length) {
    throw doc.errors[0] ?? doc.warnings[0];
  }
  if (doc.contents === null) {
    return '';
  }

  // Numeric and quoted keys can otherwise overwrite one another in toJS().
  visit(doc, {
    Pair(_, { key }) {
      if (!isScalar(key) || typeof key.value !== 'string') {
        throw new ConversionError('yamlKey');
      }
    },
  });
  return toToml(doc.toJS());
}

export function tomlToJson(input: string) {
  const data = parse(input, { integersAsBigInt: 'asNeeded' });
  checkValues(data);
  return stringifyJson(data, 3);
}

export function tomlToYaml(input: string) {
  const data = parse(input, { integersAsBigInt: 'asNeeded' });
  return stringifyYaml(data, { compat: 'yaml-1.1' });
}
