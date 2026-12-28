import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { chromium } from '@playwright/test';

const root = resolve(process.env.DIST_DIR || 'dist');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const server = createServer(async (request, response) => {
  try {
    let file = resolve(root, `.${decodeURIComponent(new URL(request.url, 'http://localhost').pathname)}`);
    if (file !== root && !file.startsWith(root + sep)) {
      response.writeHead(403).end();
      return;
    }
    try {
      if ((await stat(file)).isDirectory()) file += '/index.html';
    }
    catch { file += '.html'; }
    const content = await readFile(file);
    response.setHeader('Content-Type', types[extname(file)] ?? 'application/octet-stream');
    response.end(content);
  }
  catch { response.writeHead(404).end(); }
});
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const base = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({ headless: true, ...(process.env.BROWSER_EXECUTABLE ? { executablePath: process.env.BROWSER_EXECUTABLE } : {}) });
const results = [];

async function checkQuickSwitch(page) {
  const first = base + '/json-prettify?from=menu#tool';
  const second = base + '/json-to-csv';
  const chunk = '**/assets/json-viewer-*.js';
  let release;
  const pending = new Promise(resolve => { release = resolve; });
  await page.route(chunk, async (route) => {
    await pending;
    await route.continue();
  }, { times: 1 });

  try {
    // Click while the first tool is still loading, with the homepage behind it.
    const requested = page.waitForRequest(chunk);
    await page.goto(first, { waitUntil: 'commit' });
    await requested;
    await page.locator('a[href="/json-to-csv"]:visible').first().click();
    await page.waitForURL(second);
    await page.locator('.tool-content [data-test-id="input"]').waitFor();
  }
  finally { release(); }

  await page.goBack();
  await page.waitForURL(url => url.href !== second);
  assert.equal(page.url(), first, 'Back should restore the first tool, including its query and hash');
  await page.locator('.tool-content textarea').first().waitFor();
  await page.goForward();
  await page.waitForURL(second);
  await page.locator('.tool-content [data-test-id="input"]').waitFor();
}

try {
  for (const width of [1440, 375]) {
    const context = await browser.newContext({ viewport: { width, height: 1000 }, locale: 'zh-CN', serviceWorkers: 'block' });
    await context.route('https://**/*', route => route.abort());
    try {
      for (const route of ['/', '/json-prettify', '/crontab-generator', '/more-pdf-tools', '/image-to-pdf']) {
        const page = await context.newPage();
        const errors = [];
        page.on('pageerror', error => errors.push(error.message));
        await page.goto(base + route, { waitUntil: 'networkidle' });
        await page.locator('button[aria-pressed]').first().waitFor();
        const session = await context.newCDPSession(page);
        const { nodes } = await session.send('Accessibility.getFullAXTree');
        const unnamed = nodes.filter(node => !node.ignored && ['button', 'link', 'textbox', 'combobox', 'checkbox', 'radio', 'slider', 'switch'].includes(node.role?.value) && !node.name?.value?.trim());
        assert.equal(unnamed.length, 0, `${route} at ${width}px has unnamed controls`);
        assert.equal(await page.locator('main').count(), 1);
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
        if (route === '/') {
          await page.locator('button[aria-pressed=false]').first().click();
          assert.ok(await page.locator('button[aria-pressed=true]').count());
        }
        else if (route === '/crontab-generator') {
          assert.equal(nodes.filter(node => !node.ignored && node.role?.value === 'switch').length, 3);
        }
        else if (route === '/more-pdf-tools' || route === '/image-to-pdf') {
          const tasks = route === '/more-pdf-tools' ? ['ocr-pdf', 'compress-pdf', 'edit-pdf', 'pdf-to-word'] : ['image-to-pdf'];
          for (const slug of tasks) {
            const link = page.locator('.tool-content a[href="https://pdf.afeiii.com/zh/' + slug + '"]');
            assert.ok(await link.isVisible(), slug);
            assert.equal(await link.getAttribute('target'), '_blank');
          }
        }
        else {
          await page.locator('textarea').fill('{"z":2,"a":1}');
          await page.waitForFunction(() => document.querySelector('[data-test-id="area-content"]')?.textContent?.includes('2'));
          const content = await page.locator('[data-test-id="area-content"]').textContent();
          assert.deepEqual(JSON.parse(content), { a: 1, z: 2 });
        }
        assert.equal(await page.locator('a[href="/c-lib"]').count(), 0);
        if (route === '/') {
          await checkQuickSwitch(page);
        }
        if (route === '/json-prettify') {
          const input = page.locator('textarea');
          await input.fill('{\n  "id": 1\n  "name": "A"\n}');
          const location = page.getByText('第 3 行第 3 列', { exact: false });
          await location.waitFor({ timeout: 3000 });
          await input.fill('{"id": NaN}');
          await page.getByText(/NaN.*无穷大/).first().waitFor({ timeout: 3000 });
          assert.equal(await location.count(), 0);
          const example = await page.locator('.tool-guide code').innerText();
          await page.locator('textarea').fill(example);
          await page.waitForFunction(() => document.querySelector('[data-test-id="area-content"]')?.textContent?.includes('9007199254740993'));
          const site = new URL(await page.locator('link[rel=canonical]').getAttribute('href')).origin;
          const related = page.locator('.related-tools a[href="/json-diff"]');
          await related.focus();
          await related.press('Enter');
          await page.waitForURL(base + '/json-diff');
          await page.locator('link[rel=canonical][href="' + site + '/json-diff"]').waitFor({ state: 'attached' });
          assert.equal(await page.locator('meta[property="og:url"]').getAttribute('content'), site + '/json-diff');
          const heading = await page.locator('main h1').boundingBox();
          assert.ok(heading && heading.y >= 0 && heading.y < 1000, 'Related tool should open at the top');
          await page.goBack();
          await page.locator('link[rel=canonical][href="' + site + '/json-prettify"]').waitFor({ state: 'attached' });
          assert.equal(await page.locator('meta[property="og:url"]').getAttribute('content'), site + '/json-prettify');

          // Serve HTML directly, as a controlling service worker can do.
          await page.goto(base + '/json-minify.html?demo=1#tool');
          await page.waitForURL(base + '/json-minify?demo=1#tool');
          await page.locator('.tool-guide').waitFor();
          assert.equal(await page.locator('meta[name="robots"]').count(), 0);
          assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'), site + '/json-minify');

          await page.goto(base + '/url-parser');
          await page.locator('.tool-content input:not([readonly])').fill('https://example.org/?tag=a&tag=b&q=red+blue#top');
          await page.locator('.query-param').nth(2).waitFor();
          assert.deepEqual(await page.locator('.query-param input').evaluateAll(inputs => inputs.map(input => input.value)),
            ['tag', 'a', 'tag', 'b', 'q', 'red blue']);
          assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
        }
        assert.deepEqual(errors, []);
        results.push({ width, route, unnamedControls: 0, main: 1, pageErrors: 0 });
        await session.detach();
        await page.close();
      }
    }
    finally { await context.close(); }
  }
  console.log(JSON.stringify(results));
}
finally {
  await browser.close();
  await new Promise(resolve => server.close(resolve));
}
