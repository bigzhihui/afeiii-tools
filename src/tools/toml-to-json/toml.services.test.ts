import { describe, expect, it } from 'vitest';
import { parse } from 'smol-toml';
import { parse as parseYaml } from 'yaml';
import { jsonToToml, tomlToJson, tomlToYaml, yamlToToml } from './toml.services';
import examples from '@/tool-examples.json';

describe('TOML configuration conversion', () => {
  it('distinguishes literal dotted keys from nested tables', () => {
    const input = examples['json-to-toml'][0];
    expect(parse(jsonToToml(input))).toEqual(JSON.parse(input));
    expect(parse(jsonToToml('{values:[{port:80},false,0], scale:1e-7}'))).toEqual({ values: [{ port: 80 }, false, 0], scale: 1e-7 });
  });

  it('keeps all digits and reads local times followed by other settings', () => {
    const output = tomlToJson(examples['toml-to-json'][0]);
    expect(output).toContain('"id": 9007199254740993');
    expect(JSON.parse(output).job.start).toBe('08:30:00.000');
    expect(JSON.parse(output).job.retries).toBe(0);
    for (const id of ['9007199254740993', '-9223372036854775808', '9223372036854775807']) {
      expect(tomlToJson(jsonToToml(`{id:${id}}`))).toContain(`"id": ${id}`);
      expect(tomlToYaml(yamlToToml(`id: ${id}`))).toContain(`id: ${id}`);
    }
  });

  it('keeps array order, quoted codes and date strings in YAML', () => {
    const yaml = tomlToYaml(examples['toml-to-yaml'][0]);
    expect(yaml).toContain('mode: "on"');
    expect(parseYaml(yaml).nodes).toEqual([{ code: '001', active: true }, { code: '002', active: false }]);
    expect(parseYaml(tomlToYaml('day=2026-04-01')).day).toBe('2026-04-01');
  });

  it('resolves aliases and lets zero override the default', () => {
    const data = parse(yamlToToml(examples['yaml-to-toml'][0]));
    expect(data.worker).toEqual({ timeout: 30, retries: 0 });
    expect(data.defaults).toEqual({ timeout: 30, retries: 3 });
    expect(yamlToToml('# comment')).toBe('');
  });

  it('identifies the field instead of dropping null or silently emitting null', () => {
    expect(() => jsonToToml('{jobs:[{port:null}]}')).toThrow(expect.objectContaining({ field: 'jobs[0].port' }));
    expect(() => yamlToToml('ports: [80, null]')).toThrow('nullValue');
    expect(() => tomlToJson('values=[nan,inf]')).toThrow('nonFinite');
  });

  it('rejects unnamed roots, duplicate keys, cycles and invalid inputs', () => {
    for (const input of ['null', 'false', '[1,2]', '{}', '{n: NaN}', '{oops']) {
      expect(() => jsonToToml(input)).toThrow();
    }
    for (const input of ['a: \n', 'x: 1\nx: 2', 'a: &x [*x]', '1: a\n"1": b', 'a: *missing', 'a: 1\n---\na: 2']) {
      expect(() => yamlToToml(input)).toThrow();
    }
    expect(() => tomlToYaml('x=1\nx=2')).toThrow();
    expect(() => tomlToJson('[x')).toThrow();
  });
});
