import { expect, test } from '@playwright/test';

test.describe('Date time converter', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/date-converter');
  });

  test('Has correct title', async ({ page }) => {
    await expect(page).toHaveTitle('Date-time converter - Thirteen Months Toolbox');
  });

  test('Format is auto detected from a date and the date is correctly converted', async ({ page }) => {
    const selected = page.getByTestId('date-time-converter-format-select').locator('.c-select-input');
    await expect(selected).toHaveText('Milliseconds');

    await page.getByTestId('date-time-converter-input').fill('2023-04-12T23:10:24+02:00');

    await expect(selected).toHaveText('ISO 8601');

    expect((await page.getByTestId('JS locale date string').inputValue()).trim()).toEqual(
      'Wed Apr 12 2023 23:10:24 GMT+0200 (Central European Summer Time)',
    );
    expect((await page.getByTestId('ISO 8601').inputValue()).trim()).toEqual('2023-04-12T23:10:24+02:00');
    expect((await page.getByTestId('ISO 9075').inputValue()).trim()).toEqual('2023-04-12 23:10:24');
    expect((await page.getByTestId('Unix timestamp').inputValue()).trim()).toEqual('1681333824');
    expect((await page.getByTestId('RFC 7231').inputValue()).trim()).toEqual('Wed, 12 Apr 2023 21:10:24 GMT');
    expect((await page.getByTestId('RFC 3339').inputValue()).trim()).toEqual('2023-04-12T23:10:24+02:00');
    expect((await page.getByTestId('Timestamp').inputValue()).trim()).toEqual('1681333824000');
    expect((await page.getByTestId('UTC format').inputValue()).trim()).toEqual('Wed, 12 Apr 2023 21:10:24 GMT');
    expect((await page.getByTestId('Mongo ObjectID').inputValue()).trim()).toEqual('64371e400000000000000000');
    expect((await page.getByTestId('Excel date/time').inputValue()).trim()).toEqual('45028.88222222222');
  });

  test('Keeps a manual format while editing and can return to automatic detection', async ({ page }) => {
    const input = page.getByTestId('date-time-converter-input');
    const select = page.getByTestId('date-time-converter-format-select');
    const milliseconds = page.getByTestId('Timestamp');
    async function choose(label: string) {
      await select.locator('.c-select-input').click();
      await select.locator('.c-select-dropdown').getByText(label, { exact: true }).click();
    }

    await input.fill('45292');
    await choose('Excel serial date');
    await expect(milliseconds).toHaveValue('1704067200000');
    await input.fill('45293');
    await expect(milliseconds).toHaveValue('1704153600000');

    await choose('RFC 3339');
    await input.fill('2024-02-31T00:00:00Z');
    await expect(milliseconds).toHaveValue('');
    await input.fill('2024-01-01T00:00:00.123Z');
    await expect(milliseconds).toHaveValue('1704067200123');
    await choose('Auto-detect');
    await input.fill('-1');
    await expect(milliseconds).toHaveValue('-1000');
  });
});
