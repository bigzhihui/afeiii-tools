import { expect, test } from '@playwright/test';

test('Keeps Chinese titles readable and offers ASCII output', async ({ page }) => {
  await page.goto('/slugify-string');
  const input = page.getByTestId('slug-input');
  const output = page.getByTestId('slug-output');
  await input.fill('十三月 PDF 使用指南 2026');
  await expect(output).toHaveValue('十三月-pdf-使用指南-2026');
  await page.locator('.tool-content .n-switch').click();
  await expect(output).toHaveValue('pdf-2026');
  await input.fill('十三月');
  await expect(output).toHaveValue('');
  await expect(page.locator('.tool-content button').last()).toBeDisabled();
  await expect(page.locator('.tool-content .feedback')).toBeVisible();
  await input.fill('Café & VueGuide');
  await expect(output).toHaveValue('cafe-and-vue-guide');
  await expect(page.locator('.tool-content .feedback')).toHaveCount(0);
});
