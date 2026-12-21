import { expect, test } from '@playwright/test';

test.describe('Tool guide', () => {
  test('is shown below a covered tool, with its questions', async ({ page }) => {
    await page.goto('/jwt-parser');

    const guide = page.getByTestId('tool-guide');
    await expect(guide).toBeVisible();
    await expect(guide.getByRole('heading', { level: 2 })).toHaveText(['About this tool', 'How to use', 'Try it', 'FAQ']);
    await expect(guide.locator('dt')).toHaveCount(3);
    await expect(guide.locator('dt').first()).toHaveText('Does a readable token prove it is valid?');
  });

  test('shows both example values on the Lorem ipsum generator', async ({ page }) => {
    await page.goto('/lorem-ipsum-generator');

    const guide = page.getByTestId('tool-guide');
    await expect(guide.locator('code')).toHaveText(['2', '5']);
    await expect(guide.locator('dt')).toHaveCount(3);
  });

  test('switches the Git comparison and runs the regex memo example', async ({ page }) => {
    await page.goto('/git-memo');
    await expect(page.getByTestId('output')).toHaveValue('git diff --cached -- README.md');
    await page.getByTestId('working').click();
    await expect(page.getByTestId('output')).toHaveValue('git diff -- README.md');
    await page.goto('/regex-memo');
    await expect(page.getByTestId('matches')).toContainText('INV-0042, INV-1088');
    await page.getByTestId('sample').fill('INV-12345');
    await expect(page.getByTestId('matches')).toContainText('(0)');
  });

  test('shows the HMAC example and keeps guides off the about page', async ({ page }) => {
    await page.goto('/hmac-generator');
    await expect(page.getByTestId('tool-guide').locator('code')).toHaveText(['what do ya want for nothing?', 'Jefe']);
    await page.goto('/about');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.getByTestId('tool-guide')).toHaveCount(0);
  });

  for (const path of ['/json-prettify', '/json-minify', '/json-diff']) {
    test(`translates current numeric errors and preserves input on ${path}`, async ({ page }) => {
      await page.goto(path);
      const input = page.locator('.tool-content textarea').first();
      const content = page.locator('.tool-content');
      await input.fill('{"x":1e400}');
      await expect(content).toContainText('numeric range');
      await expect(page.locator('html')).toHaveAttribute('lang', 'en');
      await page.locator(':text-is("English"):visible').first().click();
      await page.locator('.c-select-dropdown-option:visible').filter({ hasText: '中文' }).click();
      await expect(page.locator('html')).toHaveAttribute('lang', 'zh-CN');
      await expect(content).toContainText('数字范围');
      await expect(input).toHaveValue('{"x":1e400}');
      await input.fill('{"x":null}');
      await expect(content).not.toContainText('数字范围');
    });
  }

  test.describe('in Chinese', () => {
    test.use({ locale: 'zh-CN', storageState: { cookies: [], origins: [] } });

    test('renders the Chinese text', async ({ page }) => {
      await page.goto('/jwt-parser');

      const guide = page.getByTestId('tool-guide');
      await expect(guide.getByRole('heading', { level: 2 })).toHaveText(['工具介绍', '使用方法', '试一试', '常见问题']);
      await expect(guide.locator('dt').first()).toHaveText('能看到字段就表示令牌有效吗？');
    });
  });
});
