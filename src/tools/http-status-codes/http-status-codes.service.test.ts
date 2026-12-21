import { describe, expect, it } from 'vitest';
import { searchStatusCodes } from './http-status-codes.service';

function matches(input: string, chinese = false) {
  return searchStatusCodes(input, chinese).flatMap(group => group.codes);
}

describe('HTTP status search', () => {
  it('treats codes and status lines as exact lookups', () => {
    expect(matches(' 429 ').map(item => item.code)).toEqual([429]);
    expect(matches('HTTP/1.1 404 Not Found').map(item => item.code)).toEqual([404]);
    expect(matches('999')).toEqual([]);
    expect(matches('4xx').every(item => item.code >= 400 && item.code < 500)).toBe(true);
    expect(matches('4xx').length).toBeGreaterThan(10);
  });

  it('can find both current and historical names in either language', () => {
    expect(matches('请求过多')[0].code).toBe(429);
    expect(matches('Unprocessable Entity', true)[0].code).toBe(422);
    expect(matches('too many requests', true)[0].name).toContain('请求过多');
    expect(matches('418')[0].name).toBe('Unused');
    expect(matches('104', true)[0].name).toContain('临时注册');
  });

  it('keeps the code lists aligned across locales', () => {
    const codes = matches('').map(item => item.code);
    expect(new Set(codes).size).toBe(codes.length);
    expect(matches('', true).map(item => item.code)).toEqual(codes);
    expect(matches('', true).every(item => /[\u4E00-\u9FFF]/.test(item.description))).toBe(true);
  });
});
