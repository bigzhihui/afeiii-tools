<script setup lang="ts">
import type { QRCodeErrorCorrectionLevel } from 'qrcode';
import { useQRCode } from './useQRCode';
import examples from '@/tool-examples.json';
import { useDownloadFileFromBase64 } from '@/composable/downloadBase64';

const { t, locale } = useI18n();

const foreground = ref('#000000ff');
const background = ref('#ffffffff');
const errorCorrectionLevel = ref<QRCodeErrorCorrectionLevel>('medium');

const errorCorrectionLevelOptions = computed(() => [
  { label: t('tools.qrcode-generator.errorLevels.low'), value: 'low' },
  { label: t('tools.qrcode-generator.errorLevels.medium'), value: 'medium' },
  { label: t('tools.qrcode-generator.errorLevels.quartile'), value: 'quartile' },
  { label: t('tools.qrcode-generator.errorLevels.high'), value: 'high' },
]);

const text = ref(examples['qrcode-generator'][0]);
const { qrcode, failed } = useQRCode({
  text,
  color: {
    background,
    foreground,
  },
  errorCorrectionLevel,
  options: { width: 1024 },
});

const { download } = useDownloadFileFromBase64({ source: qrcode, filename: 'qr-code.png' });
</script>

<template>
  <c-card>
    <c-input-text
      v-model:value="text"
      :label="t('tools.qrcode-generator.text')"
      multiline
      raw-text
      rows="2"
      autosize
      :placeholder="t('tools.qrcode-generator.textPlaceholder')"
      mb-4
    />
    <div class="qr-layout">
      <n-form :key="locale">
        <n-form-item :label="t('tools.qrcode-generator.foregroundColor')">
          <n-color-picker v-model:value="foreground" :modes="['hex']" />
        </n-form-item>
        <n-form-item :label="t('tools.qrcode-generator.backgroundColor')">
          <n-color-picker v-model:value="background" :modes="['hex']" />
        </n-form-item>
        <c-select
          v-model:value="errorCorrectionLevel"
          :label="t('tools.qrcode-generator.errorResistance')"
          :options="errorCorrectionLevelOptions"
        />
      </n-form>
      <div flex flex-col items-center gap-3>
        <n-image v-if="qrcode" :src="qrcode" :alt="t('tools.qrcode-generator.preview')" width="200" />
        <p v-else-if="failed" role="alert">
          {{ t('tools.qrcode-generator.failed') }}
        </p>
        <c-button :disabled="!qrcode" :aria-disabled="!qrcode" @click="download">
          {{ t('tools.qrcode-generator.download') }}
        </c-button>
      </div>
    </div>
  </c-card>
</template>

<style scoped>
.qr-layout {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(220px, 100%), 1fr));
  gap: 20px;
}
</style>
