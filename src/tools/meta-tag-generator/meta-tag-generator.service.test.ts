import { describe, expect, it } from 'vitest';
import { buildMeta } from './meta-tag-generator.service';

describe('share metadata', () => {
  it('keeps quotes, ampersands and markup in a single attribute', () => {
    const title = 'Notes & "Tips" <demo>';
    const url = 'https://example.org/notes?a=1&b=2';
    const doc = new DOMParser().parseFromString(buildMeta({ title, url }), 'text/html');
    expect(doc.querySelectorAll('meta')).toHaveLength(3);
    expect(doc.querySelector('[property="og:title"]')?.getAttribute('content')).toBe(title);
    expect(doc.querySelector('[name="twitter:title"]')?.getAttribute('content')).toBe(title);
    expect(doc.querySelector('[property="og:url"]')?.getAttribute('content')).toBe(url);
  });

  it('preserves extension names and multiple values, skipping empty entries', () => {
    expect(buildMeta({ 'video:actor': 'one\n\ntwo', 'article:tag': ' ', 'image:width': '800' })).toBe([
      '<meta property="video:actor" content="one" />',
      '<meta property="video:actor" content="two" />',
      '<meta property="og:image:width" content="800" />',
    ].join('\n'));
  });
});
