import { describe, expect, it } from 'vitest';
import { formatYaml } from './yaml-models';
import examples from '@/tool-examples.json';

describe('YAML formatter', () => {
  it('keeps comments, integer digits and quoted strings when formatting', () => {
    const formatted = formatYaml(examples['yaml-prettify'][0], { indentSize: 4 });
    expect(formatted).toBe('# staging\nservice:\n    port: 8080\n    debug: false\nid: 9007199254740993\n');
    expect(formatYaml('code: "007" # keep')).toBe('code: "007" # keep\n');
    expect(formatYaml('  ')).toBe('');
    expect(formatYaml('# comment')).toBe('# comment');
    for (const scalar of ['false', 'null', '0']) {
      expect(formatYaml(scalar).trim()).toBe(scalar);
    }
  });

  it('sorts nested mappings but preserves list and document order', () => {
    expect(formatYaml('z: {d: 2, c: 1}\na: [b, a]\n---\nx: true', { sortKeys: true }))
      .toBe('a:\n  - b\n  - a\nz:\n  c: 1\n  d: 2\n---\nx: true\n');
  });

  it('protects alias order and rejects invalid YAML', () => {
    const anchored = 'z: &original 1\na: *original';
    expect(formatYaml(anchored).trim()).toBe(anchored);
    expect(() => formatYaml(anchored, { sortKeys: true })).toThrow();
    for (const invalid of ['a: [', 'a: *unknown', 'x: 1\nx: 2']) {
      expect(() => formatYaml(invalid)).toThrow();
    }
  });
});
