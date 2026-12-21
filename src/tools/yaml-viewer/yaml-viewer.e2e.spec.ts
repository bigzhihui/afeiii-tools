import { expect, test } from '@playwright/test';

test('Formatting YAML never produces null for an empty field and recovers when sorting is turned off', async ({ page }) => {
  await page.goto('/yaml-prettify');
  const input = page.getByTestId('input');
  const output = page.getByTestId('area-content');
  const sort = page.locator('.tool-content .n-switch');
  await expect(output).toHaveText('');
  await input.fill('false');
  await expect(output).toHaveText('false');
  await input.fill('z: &original 1\na: *original');
  await sort.click();
  await expect(output).toHaveText('');
  await expect(page.locator('.tool-content .feedback')).toBeVisible();
  await sort.click();
  await expect(output).toContainText('a: *original');
  await expect(page.locator('.tool-content .feedback')).toHaveCount(0);
});
