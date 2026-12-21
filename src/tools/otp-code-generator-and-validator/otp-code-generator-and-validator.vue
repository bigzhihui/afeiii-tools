<script setup lang="ts">
import { useTimestamp } from '@vueuse/core';
import { useQRCode } from '../qr-code-generator/useQRCode';
import { buildKeyUri, generateSecret, generateTOTP, getCounterFromTime, parseSecret } from './otp.service';
import TokenDisplay from './token-display.vue';
import InputCopyable from '@/components/InputCopyable.vue';

const { t } = useI18n();

const now = useTimestamp({ interval: 250 });
const seconds = computed(() => Math.floor(now.value / 1000));
const counter = computed(() => getCounterFromTime({ now: seconds.value * 1000, timeStep: 30 }));
const secret = ref('');
const parsed = computed(() => parseSecret(secret.value));
const tokens = computed(() => {
  const key = parsed.value?.key;
  if (!key) {
    return;
  }
  const start = counter.value * 30000;
  return {
    previous: generateTOTP({ key, now: start - 30000 }),
    current: generateTOTP({ key, now: start }),
    next: generateTOTP({ key, now: start + 30000 }),
  };
});

const keyUri = computed(() => parsed.value ? buildKeyUri({ secret: parsed.value.key }) : '');
const { qrcode, failed } = useQRCode({
  text: keyUri,
  color: { background: '#ffffff', foreground: '#000000' },
  options: { width: 210 },
});
</script>

<template>
  <div class="otp">
    <p>{{ t('tools.otp-generator.note') }}</p>
    <c-input-text
      v-model:value="secret" test-id="secret" raw-text
      :label="t('tools.otp-generator.secret')"
      :placeholder="t('tools.otp-generator.secretPlaceholder')"
    />
    <div flex flex-wrap justify-center gap-2>
      <c-button data-test-id="random" @click="secret = generateSecret()">
        {{ t('tools.otp-generator.generateRandomSecret') }}
      </c-button>
      <c-button data-test-id="clear" @click="secret = ''">
        {{ t('common.clear') }}
      </c-button>
    </div>
    <c-alert v-if="secret && !parsed" role="alert">
      {{ t('tools.otp-generator.validationBase32') }}
    </c-alert>
    <div v-if="tokens && parsed" class="details">
      <div min-w-0 text-center>
        <TokenDisplay :tokens="tokens" />
        <p data-test-id="remaining" mt-2>
          {{ t('tools.otp-generator.nextIn', [30 - seconds % 30]) }}
        </p>
        <img v-if="qrcode" :src="qrcode" :alt="t('tools.otp-generator.qr')" mx-auto my-3 block max-w-full>
        <p v-if="failed">
          {{ t('tools.otp-generator.qrError') }}
        </p>
        <a :href="keyUri" rel="noreferrer" underline>{{ t('tools.otp-generator.openKeyUri') }}</a>
      </div>
      <div min-w-0 flex flex-col gap-3>
        <InputCopyable :label="t('tools.otp-generator.secretInHex')" :value="parsed.hex" readonly test-id="hex" />
        <InputCopyable :label="t('tools.otp-generator.epoch')" :value="String(seconds)" readonly />
        <InputCopyable :label="t('tools.otp-generator.count')" :value="String(counter)" readonly />
        <InputCopyable :label="t('tools.otp-generator.paddedHex')" :value="counter.toString(16).padStart(16, '0')" readonly />
      </div>
    </div>
  </div>
</template>

<style scoped>
.otp, .details {
  display: grid;
  gap: 16px;
  width: 100%;
  min-width: 0;
  grid-template-columns: minmax(0, 1fr);
}
@media (min-width: 800px) {
  .details { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
</style>
