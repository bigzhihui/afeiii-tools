import { expect, test } from '@playwright/test';

test.describe('Tool - OTP code generator', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      Date.now = () => 59000; // RFC 6238, Appendix B
    });
    await page.goto('/otp-generator');
  });

  test('Has title', async ({ page }) => {
    await expect(page).toHaveTitle('OTP code generator - Thirteen Months Toolbox');
  });

  test('only shows codes and QR for valid Base32', async ({ page }) => {
    const input = page.getByTestId('secret');
    await input.fill('mzxw 6yq=');
    await expect(page.getByTestId('hex')).toHaveValue('666f6f62');
    await expect(page.locator('.otp img')).toBeVisible();
    await input.fill('ITTOOLS');
    await expect(page.getByTestId('current-otp')).toHaveCount(0);
    await expect(page.locator('.otp img, .otp a')).toHaveCount(0);
  });

  test('shows adjacent codes around the RFC sample', async ({ page }) => {
    await page.getByTestId('secret').fill('GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ');
    await expect(page.getByTestId('previous-otp')).toHaveText('755224');
    await expect(page.getByTestId('current-otp')).toHaveText('287082');
    await expect(page.getByTestId('next-otp')).toHaveText('359152');
  });

  test('generates and clears a test secret on request', async ({ page }) => {
    const input = page.getByTestId('secret');
    await expect(input).toHaveValue('');
    await page.getByTestId('random').click();
    await expect(input).toHaveValue(/^[A-Z2-7]{32}$/);
    await page.getByTestId('clear').click();
    await expect(page.getByTestId('hex')).toHaveCount(0);
  });
});
