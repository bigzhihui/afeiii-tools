import { isValidCron } from 'cron-validator';

export const shortcuts = {
  '@yearly': '0 0 1 1 *',
  '@annually': '0 0 1 1 *',
  '@monthly': '0 0 1 * *',
  '@weekly': '0 0 * * 0',
  '@daily': '0 0 * * *',
  '@midnight': '0 0 * * *',
  '@hourly': '0 * * * *',
};

export function normalizeCron(value: string) {
  const expression = value.trim().replace(/\s+/g, ' ');
  return Object.prototype.hasOwnProperty.call(shortcuts, expression) ? shortcuts[expression as keyof typeof shortcuts] : expression;
}

export function isCronValid(value: string) {
  const cron = normalizeCron(value);
  return cron === '@reboot' || isValidCron(cron, { allowBlankDay: true, alias: true, seconds: true, allowSevenAsSunday: true });
}
