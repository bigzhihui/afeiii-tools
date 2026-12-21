import { expect, it } from 'vitest';
import { normalizeList } from './email-normalizer.service';

it('keeps source line numbers separate from successful addresses and deduplicates on request', () => {
  const list = ' Ada.Lee+demo@gmail.com \r\n\r\nbad\nadalee@googlemail.com\nDev.Team+qa@example.org';
  expect(normalizeList(list, false)).toEqual({
    invalid: [3],
    results: ['adalee@gmail.com', 'adalee@gmail.com', 'dev.team+qa@example.org'],
  });
  expect(normalizeList(list, true).results).toEqual(['adalee@gmail.com', 'dev.team+qa@example.org']);
  expect(normalizeList('A.B+dev@live.com\na.b+dev@outlook.com', true).results).toEqual(['a.b@live.com', 'a.b@outlook.com']);
});

it('excludes malformed addresses even if stripping an alias leaves an empty name', () => {
  const input = 'a..b@example.org\na@test-.org\n+abc@gmail.com\nx@example..com\na@b@c.org';
  expect(normalizeList(input, false)).toEqual({ invalid: [1, 2, 3, 4, 5], results: [] });
});
