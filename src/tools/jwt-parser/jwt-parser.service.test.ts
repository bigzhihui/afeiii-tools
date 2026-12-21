import { describe, expect, it } from 'vitest';
import { decodeJwt } from './jwt-parser.service';
import { textToBase64 } from '@/utils/base64';
import examples from '@/tool-examples.json';

const sample = examples['jwt-parser'][0];
const [header, payload] = sample.split('.');
const encode = (value: string) => textToBase64(value, { makeUrlSafe: true });

describe('JWT display', () => {
  it('reads the complete demo, accepts a Bearer prefix and labels time in UTC', () => {
    const { payload: rows } = decodeJwt({ jwt: `  Bearer ${sample}\n` });
    expect(rows[0].value).toBe('demo-42');
    expect(rows[1].friendlyValue).toBe('2024-01-01 00:00:00 UTC');
    expect(rows[2].friendlyValue).toBe('2024-01-01 01:00:00 UTC');
  });

  it('rejects incomplete or non-object data instead of showing partial claims', () => {
    const bad = [`${header}.${payload}`, `${sample}.extra`, `${header}.${encode('[]')}.`, `${header}.${encode('null')}.`,
      `${encode('{}')}.${payload}.`, `${header}.${payload}!.`, `${encode('{"alg":"HS256"}')}.${payload}.`];
    for (const jwt of bad) {
      expect(() => decodeJwt({ jwt })).toThrow();
    }
  });

  it('displays null, large integers and invalid dates without inventing a time', () => {
    const data = encode('{"iss":"示例","iat":0,"exp":"tomorrow","a":null,"id":9007199254740993}');
    const rows = decodeJwt({ jwt: `${header}.${data}.` }).payload;
    expect(rows[0].value).toBe('示例');
    expect(rows[1].friendlyValue).toBe('1970-01-01 00:00:00 UTC');
    expect(rows[2].invalidTime).toBe(true);
    expect(rows[3].value).toBe('null');
    expect(rows[4].value).toBe('9007199254740993');
  });
});
