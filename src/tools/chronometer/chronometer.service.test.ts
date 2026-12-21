import { describe, expect, it } from 'vitest';
import { elapsedMs, formatMs } from './chronometer.service';

describe('chronometer', () => {
  it('excludes paused time, preserves fractional frames and rolls into hours', () => {
    const paused = elapsedMs(0, 100, 1100.75);
    expect(elapsedMs(paused, 8100, 8400.25)).toBe(1301);
    expect(formatMs(paused)).toBe('00:01.000');
    expect(formatMs(3599999.9)).toBe('59:59.999');
    expect(formatMs(3600000)).toBe('01:00:00.000');
  });

  describe('formatChronometerTime', () => {
    it('format the elapsed time', () => {
      expect(formatMs(0)).toEqual('00:00.000');
      expect(formatMs(1)).toEqual('00:00.001');
      expect(formatMs(123456)).toEqual('02:03.456');
      expect(formatMs(12345600)).toEqual('03:25:45.600');
    });
  });
});
