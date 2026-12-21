import { format, formatDuration } from 'date-fns';
import { enGB, zhCN } from 'date-fns/locale';
import { readDecimal } from '@/utils/decimal-input';

export function estimate(total: string, perInterval: string, interval: string, multiplier: number, start: string) {
  const amount = readDecimal(total);
  const units = readDecimal(perInterval);
  const span = readDecimal(interval);
  if (amount === null || amount < 0 || units === null || units <= 0 || span === null || span <= 0) {
    return { error: 'invalid' };
  }
  const date = new Date(start);
  if (!Number.isFinite(date.getTime()) || format(date, 'yyyy-MM-dd\'T\'HH:mm') !== start.slice(0, 16)) {
    return { error: 'invalidDate' };
  }

  const duration = Math.round(amount / units * span * multiplier);
  const end = new Date(date.getTime() + duration);
  if (!Number.isSafeInteger(duration) || !Number.isFinite(end.getTime()) || end.getFullYear() > 9999) {
    return { error: 'tooLarge' };
  }
  return { duration, end: format(end, duration % 1000 ? 'yyyy-MM-dd HH:mm:ss.SSS' : 'yyyy-MM-dd HH:mm:ss') };
}

export function formatMsDuration(duration: number, locale: string) {
  const ms = duration % 1000;
  const time = formatDuration({
    hours: Math.floor(duration / 3600000),
    minutes: Math.floor(duration / 60000) % 60,
    seconds: Math.floor(duration / 1000) % 60,
  }, { locale: locale === 'zh' ? zhCN : enGB });
  const fraction = ms || !time ? `${ms} ${locale === 'zh' ? '毫秒' : 'ms'}` : '';
  return [time, fraction].filter(Boolean).join(' ');
}
