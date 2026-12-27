// @vitest-environment node
import { test } from 'vitest';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = path => readFileSync(path, 'utf8');

import { prerender } from '../scripts/vite-plugin-prerender.mjs';
import { sitemap } from '../scripts/vite-plugin-sitemap.mjs';

test('privacy is reachable with and without JavaScript', () => {
  const output = { 'index.html': { type: 'asset', fileName: 'index.html', source: read('index.html') } };
  const ctx = { emitFile(asset) { output[asset.fileName] = asset; } };
  prerender().generateBundle.call(ctx, {}, output);
  sitemap().generateBundle.call(ctx);
  for (const key of ['jwt-parser', 'password-strength-analyser', 'bcrypt', 'basic-auth-generator', 'rsa-key-pair-generator', 'encryption', 'wifi-qrcode-generator', 'token-generator', 'hmac-generator']) {
    assert.ok(output[key + '.html'].source.includes('data-sensitive-notice'), key);
  }
  assert.ok(!output['json-prettify.html'].source.includes('data-sensitive-notice'));
  assert.ok(read('src/layouts/tool.layout.vue').includes('data-sensitive-notice'));
  for (const slug of ["json-prettify","yaml-prettify","html-wysiwyg-editor","ipv4-address-converter","ipv4-range-expander","mac-address-generator"]) {
    assert.match(output[slug + '.html'].source, /data-storage-notice[^>]*>[^<]*浏览器/, slug);
  }
  assert.match(output['privacy.html'].source, /JSON.*YAML.*HTML.*原文/);
  assert.match(read('locales/en.yml'), /JSON.*YAML.*HTML.*input/);
  assert.ok(output['privacy.html'], 'missing privacy page');
  assert.ok(output['sitemap.xml'].source.includes('<loc>https://tools.afeiii.com/privacy</loc>'));
  for (const file of Object.values(output).filter(x => x.fileName.endsWith('.html')))
    assert.ok(file.source.includes('href="/privacy"'), file.fileName);
  const page = output['privacy.html'].source;
  for (const term of ['<h1>', 'PDF 翻译', 'https://afeiii.com/privacy/#advertising', 'Cloudflare']) assert.ok(page.includes(term), term);
  assert.ok(read('locales/en.yml').includes(']({advertising})'));
  assert.ok(page.includes('href="https://afeiii.com/privacy/"'));
  assert.ok(!page.includes('{advertising}'));
  assert.ok(read('src/router.ts').includes("path: '/privacy'"));
  assert.ok(read('src/composable/page-head.ts').includes("path === '/privacy'"));
  const links = JSON.parse(read('src/afeiii-links.json'));
  assert.equal(links.privacy, '/privacy');
  assert.match(read('src/components/AppFooter.vue'), /<RouterLink :to="links\.privacy"/);
  assert.ok(output['json-prettify.html'].source.includes('href="https://afeiii.com/guides/json-formatting/"'));
  assert.ok(output['json-to-csv.html'].source.includes('href="https://afeiii.com/guides/excel-csv-encoding/"'));
  assert.ok(!output['yaml-prettify.html'].source.includes('href="https://afeiii.com/guides/json-formatting/"'));
});
