import { nextTick, ref } from 'vue';
import { describe, expect, it, vi } from 'vitest';
import { useQRCode } from './useQRCode';

vi.mock('qrcode', () => ({
  default: {
    toDataURL: async (value: string) => {
      if (value === 'oversized') {
        throw new Error('capacity');
      }
      return value;
    },
  },
}));

describe('QR preview', () => {
  it('keeps whitespace, clears stale results and recovers from errors', async () => {
    const text = ref(' old ');
    const { qrcode, failed } = useQRCode({ text, color: { foreground: '#000000', background: '#ffffff' } });
    await nextTick();
    expect(qrcode.value).toBe(' old ');
    text.value = 'oversized';
    await nextTick();
    expect(failed.value).toBe(true);
    expect(qrcode.value).toBe('');
    text.value = 'next';
    await nextTick();
    expect(qrcode.value).toBe('next');
    expect(failed.value).toBe(false);
    text.value = '  ';
    await nextTick();
    expect(qrcode.value).toBe('');
  });
});
