import { expect, test } from '@playwright/test';

test('SQL formatter clears stale results on error and recovers on edit', async ({ page }) => {
  await page.goto('/sql-prettify');
  const input = page.getByTestId('input');
  const output = page.getByTestId('area-content');
  const feedback = page.getByText(/Cannot format this statement/);

  await expect(output).toContainText('SELECT');
  await input.fill('select (');
  await expect(feedback).toBeVisible();
  await expect(output).toHaveText('');
  await input.fill('select id from orders');
  await expect(feedback).toBeHidden();
  await expect(output).toContainText('orders');
});
