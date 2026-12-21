import { describe, expect, it } from 'vitest';
import { createConversion, jsonToYaml, yamlToJson } from './yaml-conversion';

describe('YAML and JSON conversion', () => {
  it('preserves scalar values and distinguishes them from empty input', () => {
    for (const text of ['false', 'null', '0', 'true', '""']) {
      expect(yamlToJson(text)).toBe(text);
      expect(yamlToJson(jsonToYaml(text))).toBe(text);
    }
    expect(yamlToJson('')).toBe('');
    expect(yamlToJson('# just a comment')).toBe('');
    expect(jsonToYaml('  ')).toBe('');
  });

  it('keeps integers, numeric strings and YAML 1.1 ambiguous strings distinct', () => {
    const result = jsonToYaml('{id:9007199254740993,code:"001",flag:"on", mode:"false", items:[0,false,null],}');
    expect(result).toContain('id: 9007199254740993');
    expect(result).toContain('flag: "on"');
    expect(yamlToJson(result)).toContain('"id": 9007199254740993');
    expect(yamlToJson(result)).toContain('"code": "001"');
    expect(yamlToJson(result)).toContain('"mode": "false"');
  });

  it('detects key collisions after merging and preserves distinct scalar keys', () => {
    for (const input of [
      '200: first\n"200": second',
      'nested:\n  "true": one\n  true: two',
      'defaults: &d { 1: first }\nitem: { <<: *d, "1": second }',
    ]) {
      expect(() => yamlToJson(input)).toThrow();
    }
    expect(JSON.parse(yamlToJson('200: ok\n404: missing'))).toEqual({ 200: 'ok', 404: 'missing' });
  });

  it('quotes literal merge keys at any depth on the return trip', () => {
    const input = '{"<<":"literal","list":[{"<<":{"mode":"test"}}]}';
    expect(JSON.parse(yamlToJson(jsonToYaml(input)))).toEqual(JSON.parse(input));
  });

  it('uses the same merge rules for validation and output', () => {
    const result = yamlToJson('defaults: &d\n  x: 1\n  y: 2\nworker:\n  <<: *d\n  y: false');
    expect(JSON.parse(result).worker).toEqual({ x: 1, y: false });
  });

  it('clears invalid results and recovers on the next edit', () => {
    const read = createConversion(yamlToJson);
    expect(read('true')).toBe('true');
    for (const input of ['a: [', 'x: 1\nx: 2', 'x: *missing', 'a: .inf', '---\na\n---\nb']) {
      expect(read(input)).toBeUndefined();
    }
    expect(read('0')).toBe('0');
    expect(() => jsonToYaml('{n: NaN}')).toThrow();
    expect(() => jsonToYaml('{bad')).toThrow();
  });
});
