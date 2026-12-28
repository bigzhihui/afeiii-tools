// @vitest-environment node
import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { prerender } from '../scripts/vite-plugin-prerender.mjs';

const output = { 'index.html': { type: 'asset', fileName: 'index.html', source: readFileSync('index.html', 'utf8') } };
prerender().generateBundle.call({ emitFile(asset) { output[asset.fileName] = asset; } }, {}, output);

test('PDF tasks have direct Chinese links before the app starts', () => {
  const html = output['more-pdf-tools.html'].source;
  for (const slug of ['ocr-pdf', 'compress-pdf', 'edit-pdf', 'pdf-to-word']) {
    expect(html).toContain('href="https://pdf.afeiii.com/zh/' + slug + '"');
  }
});

test('image printing links to the separate image quality tool', () => {
  const html = output['image-to-pdf.html'].source;
  expect(html).toContain('href="https://pdf.afeiii.com/zh/image-to-pdf"');
  expect(html).toContain('190 × 277');
});

test('JSON troubleshooting points to the guide and explains a missing comma', () => {
  const html = output['json-prettify.html'].source;
  expect(html).toContain('href="https://afeiii.com/guides/json-formatting/"');
  expect(html).toContain('缺少逗号');
});
