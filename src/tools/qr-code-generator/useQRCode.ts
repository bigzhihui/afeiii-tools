import { type MaybeRef, get } from '@vueuse/core';
import QRCode, { type QRCodeErrorCorrectionLevel, type QRCodeToDataURLOptions } from 'qrcode';
import { isRef, ref, watch } from 'vue';

export function useQRCode({
  text,
  color: { background, foreground },
  errorCorrectionLevel,
  options,
}: {
  text: MaybeRef<string>
  color: { foreground: MaybeRef<string>; background: MaybeRef<string> }
  errorCorrectionLevel?: MaybeRef<QRCodeErrorCorrectionLevel>
  options?: QRCodeToDataURLOptions
}) {
  const qrcode = ref('');
  const failed = ref(false);
  watch(
    [text, background, foreground, errorCorrectionLevel].filter(isRef),
    async (_, __, onCleanup) => {
      let active = true;
      onCleanup(() => {
        active = false;
      });
      qrcode.value = '';
      failed.value = false;
      const value = get(text);
      if (!value.trim()) {
        return;
      }

      try {
        const url = await QRCode.toDataURL(value, {
          ...options,
          color: {
            dark: get(foreground),
            light: get(background),
            ...options?.color,
          },
          errorCorrectionLevel: get(errorCorrectionLevel) ?? 'M',
        });
        if (active) {
          qrcode.value = url;
        }
      }
      catch {
        if (active) {
          failed.value = true;
        }
      }
    },
    { immediate: true },
  );

  return { qrcode, failed };
}
