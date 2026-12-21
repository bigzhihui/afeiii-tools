import { describe, expect, it } from 'vitest';
import { lookupExtensions, lookupMime, suggestions } from './mime-types.service';

describe('MIME types', () => {
  it('accepts HTTP headers and drops parameters', () => {
    expect(lookupExtensions(' Content-Type: Application/JSON; charset=utf-8 ')).toEqual(['.json', '.map']);
    expect(lookupExtensions('image/jpeg')).toContain('.jpg');
    expect(lookupExtensions('text/unknown-type')).toEqual([]);
  });

  it('uses the last extension of a filename, ignoring case and query strings', () => {
    for (const input of ['JSON', '.json', 'report.JSON', 'C:\\docs\\report.min.JSON', '/a.b/report.json?file=x.png#part']) {
      expect(lookupMime(input)).toBe('application/json');
    }
    for (const input of ['', 'unknown.zzzzzz', 'a.', 'constructor', '__proto__']) {
      expect(lookupMime(input)).toBe('');
    }
  });

  it('keeps partial matches separate from exact results', () => {
    expect(lookupMime('jpegg')).toBe('');
    expect(suggestions('application/jso', 'mime')).toContain('application/json');
    expect(suggestions('', 'extension')).toEqual([]);
  });
});
