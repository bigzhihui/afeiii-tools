import { describe, expect, it } from 'vitest';
import { parseJson, stringifyJson } from './json-integers';
import { formatJson } from '@/tools/json-viewer/json.models';
import { diff } from '@/tools/json-diff/json-diff.models';

describe('integer-safe JSON tools', () => {
  it('keeps nested and signed integers as numbers, including in JSON5', () => {
    const input = '{z: -9007199254740993, /* 9999999999999999 */ a: [9007199254740993, "9007199254740993"],}';
    expect(formatJson({ rawJson: input, indentSize: 0 })).toBe('{"a":[9007199254740993,"9007199254740993"],"z":-9007199254740993}');
    expect(stringifyJson(parseJson('0x20000000000001'))).toBe('9007199254740993');
    expect(stringifyJson(parseJson('9'.repeat(320)))).toBe('9'.repeat(320));
  });

  it('leaves strings and keys intact, even if they resemble placeholders', () => {
    const input = '{"__integer_1":"__integer__2","id":9007199254740993,"s":"abc9007199254740993","__proto__":1}';
    expect(stringifyJson(parseJson(input))).toBe(input);
    expect(formatJson({ rawJson: input, indentSize: 0 })).toContain('"__proto__":1');
    expect(stringifyJson(parseJson('{id9007199254740993:1}'))).toBe('{"id9007199254740993":1}');
  });

  it('keeps scalar values, ordinary numbers and invalid inputs distinct', () => {
    expect(stringifyJson(parseJson('[false,0,null,1.2,3e2]'))).toBe('[false,0,null,1.2,300]');
    expect(() => parseJson('[9007199254740993 1]')).toThrow();
  });

  it('rejects non-finite values instead of turning them into null', () => {
    for (const value of ['1e400', '-1e400', 'Infinity', '-Infinity', 'NaN']) {
      expect(() => parseJson(value)).toThrow();
      expect(() => parseJson(`{values:[9007199254740993,${value}]}`)).toThrow();
    }
    expect(() => stringifyJson({ items: [Number.NaN] })).toThrow();
    expect(stringifyJson(parseJson('["NaN","1e400",null]'))).toBe('["NaN","1e400",null]');
  });

  it('detects adjacent integers and type changes', () => {
    expect(diff(parseJson('9007199254740992'), parseJson('9007199254740993')).status).toBe('updated');
    expect(diff(parseJson('9007199254740993'), parseJson('"9007199254740993"')).status).toBe('updated');
    expect(diff([], {}).type).toBe('value');
    expect(diff({ items: [1] }, { items: null }).status).toBe('children-updated');
  });
});
