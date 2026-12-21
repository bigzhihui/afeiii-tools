import { describe, expect, it } from 'vitest';
import { renderForPrint, renderMarkdown } from './markdown-to-html.service';

describe('markdown to HTML', () => {
  it('renders a fragment with a heading, list and inline code', () => {
    expect(renderMarkdown('## Release 2\n\n- **Fixed** the timeout\n- Run `npm test`')).toBe(
      '<h2>Release 2</h2>\n<ul>\n<li><strong>Fixed</strong> the timeout</li>\n<li>Run <code>npm test</code></li>\n</ul>\n',
    );
    expect(renderMarkdown('  \n')).toBe('');
  });

  it('uses escaped alternative text for print without changing the copied code', () => {
    const source = '![<b>Tea</b>](https://example.org/tea.png)';
    expect(renderForPrint(source)).toBe('<p>&lt;b&gt;Tea&lt;/b&gt;</p>\n');
    expect(renderMarkdown(source)).toContain('<img src="https://example.org/tea.png"');
  });

  it('treats literal HTML as text in both outputs', () => {
    for (const render of [renderMarkdown, renderForPrint]) {
      expect(render('<img src="photo.png">')).toContain('&lt;img');
    }
  });
});
