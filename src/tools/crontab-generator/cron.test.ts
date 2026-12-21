import { describe, expect, it } from 'vitest';
import { isCronValid, normalizeCron, shortcuts } from './cron';

describe('cron examples', () => {
  it('expands the shortcuts and treats reboot separately', () => {
    for (const [name, expression] of Object.entries(shortcuts)) {
      expect(isCronValid(name)).toBe(true);
      expect(normalizeCron(name)).toBe(expression);
    }
    expect(isCronValid('@reboot')).toBe(true);
    expect(isCronValid('@unknown')).toBe(false);
  });

  it('accepts five fields or optional seconds, not four fields or commands', () => {
    for (const input of ['* * * * *', '1-10 * * * *', '1,10 * * * *', '*/10 * * * *', '0 9 * * 1-5', '0 0 9 * * 7']) {
      expect(isCronValid(input)).toBe(true);
    }
    expect(isCronValid('*/10 * * *')).toBe(false);
    expect(isCronValid('0 9 * * 1-5 echo hello')).toBe(false);
    expect(isCronValid('0 25 * * *')).toBe(false);
  });
});
