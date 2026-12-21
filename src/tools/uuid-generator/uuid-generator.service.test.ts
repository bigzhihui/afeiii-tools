import { describe, expect, it } from 'vitest';
import { generateUuids, namespaces } from './uuid-generator.service';
import { generationCount } from '@/utils/generation-count';

describe('UUID generator', () => {
  it('uses the selected namespace once, preserving name whitespace', () => {
    const dns = ` ${namespaces.DNS.toUpperCase()} `;
    const v5 = generateUuids('v5', 3, dns, 'example.com');
    expect(v5).toBe('cfbff0d1-9375-5685-968c-48ce8b15ae17');
    expect(generateUuids('v5', 3, dns, 'example.com ')).not.toBe(v5);
    expect(generateUuids('v3', 3, dns, 'example.com')).toBe('9073926b-929f-31c2-abc9-fad77ae3e8eb');
    expect(generateUuids('v5', 3, 'invalid', 'example.com')).toBe('');
    expect(generateUuids('v3', 3, dns, ' ')).toBe('');
    expect(generateUuids('NIL', 3, '', '')).toBe('00000000-0000-0000-0000-000000000000');
  });

  it('checks the entire input before allocating a batch', () => {
    for (const input of ['', '0', '-1', '1.5', '1e1', '51', 'Infinity', '2,3']) {
      expect(generationCount(input, 50)).toBe(0);
    }
    for (const version of ['v1', 'v4'] as const) {
      const ids = generateUuids(version, generationCount('50', 50), '', '').split('\n');
      expect(new Set(ids).size).toBe(50);
      expect(ids.every(id => id[14] === version[1])).toBe(true);
    }
  });
});
