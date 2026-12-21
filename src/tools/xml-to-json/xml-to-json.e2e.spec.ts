import { expect, test } from '@playwright/test';

test('Rejects partial XML documents and recovers on the next edit', async ({ page }) => {
  await page.goto('/xml-to-json');
  const input = page.getByTestId('input');
  const output = page.getByTestId('area-content');

  for (const invalid of ['<a/><b/>', '<a>', '<x:a/>']) {
    await input.fill(invalid);
    await expect(page.locator('.tool-content .feedback')).toBeVisible();
    await expect(output).toHaveText('');
  }

  await input.fill('<p>A <b>B</b> C</p>');
  await expect(output).toContainText('"_children"');
  await expect(page.locator('.tool-content .feedback')).toHaveCount(0);
});

test('Validates generated XML and preserves escaped attribute values', async ({ page }) => {
  await page.goto('/json-to-xml');
  const input = page.getByTestId('input');
  const output = page.getByTestId('area-content');

  await input.fill('{"x:root":{}}');
  await expect(page.locator('.tool-content .feedback')).toBeVisible();
  await expect(output).toHaveText('');
  await input.fill('{"root":{"_attributes":{"name":"A & B"},"item":[0,false]}}');
  await expect(output).toHaveText('<root name="A &amp; B"><item>0</item><item>false</item></root>');
});

test('Translates the current validation error without losing the input', async ({ page }) => {
  await page.goto('/json-to-xml');
  const input = page.getByTestId('input');
  await input.fill('{"a":1,"b":2}');
  const message = page.locator('.tool-content .feedback');
  await expect(message).toContainText('one root');
  await page.locator(':text-is("English"):visible').first().click();
  await page.locator('.c-select-dropdown-option:visible').filter({ hasText: '中文' }).click();
  await expect(message).toContainText('一个根元素');
  await expect(input).toHaveValue('{"a":1,"b":2}');
});
