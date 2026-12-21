import { expect, test } from '@playwright/test';

test.describe('Tool - XML formatter', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/xml-formatter');
  });

  test('Has correct title', async ({ page }) => {
    await expect(page).toHaveTitle('XML formatter - Thirteen Months Toolbox');
  });

  test('preserves inherited whitespace and clears broken XML', async ({ page }) => {
    const input = page.getByTestId('input');
    const output = page.getByTestId('area-content');
    const xml = '<r xml:space="preserve"><p> hello\n  world </p></r>';
    await input.fill(xml);
    expect(await output.textContent()).toBe(xml);
    await input.fill('<a><b></a>');
    await expect(page.locator('.tool-content .feedback')).toBeVisible();
    await expect(output).toHaveText('');
  });

  test('XML is converted into a human readable format', async ({ page }) => {
    await page.getByTestId('input').fill('<foo><bar>baz</bar><bar>baz</bar></foo>');

    const formattedXml = await page.getByTestId('area-content').innerText();

    expect(formattedXml.trim()).toEqual(`
<foo>
  <bar>baz</bar>
  <bar>baz</bar>
</foo>`.trim());
  });
});
