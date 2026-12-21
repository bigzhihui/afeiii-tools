import { Document, Scalar, isScalar, parseDocument, visit } from 'yaml';
import { parseJson, stringifyJson } from './json-integers';

// Keep YAML keys distinct through merge resolution, then check the JSON names.
function jsonObject(_key: unknown, value: unknown) {
  if (!(value instanceof Map)) {
    return value;
  }
  const record: Record<string, unknown> = Object.create(null);
  for (const [key, item] of value) {
    if (key !== null && typeof key === 'object') {
      throw new TypeError('Expected a scalar key');
    }
    const name = String(key);
    if (name in record) {
      throw new TypeError('Duplicate JSON key');
    }
    record[name] = item;
  }
  return record;
}

export function yamlToJson(input: string) {
  const doc = parseDocument(input, { merge: true, intAsBigInt: true });
  if (doc.errors.length || doc.warnings.length) {
    throw doc.errors[0] ?? doc.warnings[0];
  }
  if (doc.contents === null) {
    return '';
  }
  return stringifyJson(doc.toJS({ mapAsMap: true, reviver: jsonObject }), 3);
}

export function jsonToYaml(input: string) {
  // Also quote strings such as "on" and dates for readers using YAML 1.1.
  if (!input.trim()) {
    return '';
  }
  const doc = new Document(parseJson(input), { compat: 'yaml-1.1' });
  visit(doc, {
    Pair(_, { key }) {
      // An unquoted << would be read as a merge instruction on the return trip.
      if (isScalar(key) && key.value === '<<') {
        key.type = Scalar.QUOTE_DOUBLE;
      }
    },
  });
  return doc.toString();
}

// FormatTransformer requests the output and validation separately for the same edit.
export function createConversion(convert: (input: string) => string) {
  let previous: string | undefined;
  let result: string | undefined;
  return (input: string) => {
    if (input !== previous) {
      previous = input;
      try {
        result = convert(input);
      }
      catch {
        result = undefined;
      }
    }
    return result;
  };
}
