import { hashSync } from 'bcryptjs';
import { describe, expect, it } from 'vitest';
import { calculate } from './bcrypt.service';

describe('bcrypt test form', () => {
  it('generates a salted value and preserves whitespace when comparing', () => {
    const text = ' demo 表 ';
    const result = calculate({ text, cost: 10 });
    if (!('hash' in result)) {
      throw new Error('Missing hash');
    }
    expect(result.hash).toHaveLength(60);
    expect(calculate({ text, hash: ` ${result.hash}\n` })).toEqual({ match: true });
    expect(calculate({ text: text.trim(), hash: result.hash })).toEqual({ match: false });
  });

  it('counts UTF-8 bytes in both forms and refuses silent truncation', () => {
    const text = '表'.repeat(24);
    const hash = hashSync(text, 4);
    expect(calculate({ text, hash })).toEqual({ match: true });
    expect(calculate({ text: `${text}a`, hash })).toEqual({ error: 'tooLong' });
    expect(calculate({ text: '🔑'.repeat(19), cost: 10 })).toEqual({ error: 'tooLong' });
    expect(calculate({ text: '', hash })).toEqual({ error: 'empty' });
  });

  it('handles compatible prefixes and malformed hashes separately from a mismatch', () => {
    const text = 'Demo-only-17';
    const hash = hashSync(text, 4);
    for (const prefix of ['$2a$', '$2b$', '$2y$']) {
      expect(calculate({ text, hash: prefix + hash.slice(4) })).toEqual({ match: true });
    }
    for (const value of ['', 'wrong', hash.slice(1), `${hash.slice(0, -1)}!`, `${hash.slice(0, -1)}/`]) {
      expect(calculate({ text, hash: value })).toEqual({ error: 'invalid' });
    }
  });

  it('bounds both the requested and the embedded cost before calculating', () => {
    for (const cost of [0, 9, 10.5, 15, 100, Number.NaN]) {
      expect(calculate({ text: 'demo', cost })).toEqual({ error: 'unsupported' });
    }
    const hash = hashSync('demo', 4).replace('$04$', '$15$');
    expect(calculate({ text: 'demo', hash })).toEqual({ error: 'unsupported' });
  });
});
