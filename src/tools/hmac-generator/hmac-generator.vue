<script setup lang="ts">
import {
  HmacMD5,
  HmacRIPEMD160,
  HmacSHA1,
  HmacSHA224,
  HmacSHA256,
  HmacSHA3,
  HmacSHA384,
  HmacSHA512,
} from 'crypto-js';
import { useI18n } from 'vue-i18n';

import { type Encoding, formatDigest } from '../hash-text/hash-text.service';
import { useCopy } from '@/composable/copy';

const { t } = useI18n();

const algos = {
  'MD5': HmacMD5,
  'RIPEMD160': HmacRIPEMD160,
  'SHA1': HmacSHA1,
  'Keccak-512': HmacSHA3,
  'SHA224': HmacSHA224,
  'SHA256': HmacSHA256,
  'SHA384': HmacSHA384,
  'SHA512': HmacSHA512,
} as const;

const plainText = ref('');
const secret = ref('');
const hashFunction = ref<keyof typeof algos>('SHA256');
const encoding = ref<Encoding>('Hex');
const hmac = computed(() => {
  if (!secret.value) {
    return '';
  }
  return formatDigest(algos[hashFunction.value](plainText.value, secret.value), encoding.value);
});
const { copy } = useCopy({ source: hmac, text: () => t('common.copied') });

function clear() {
  plainText.value = '';
  secret.value = '';
}

const encodingOptions = computed(() => [
  {
    label: t('tools.hash-text.encoding.bin'),
    value: 'Bin',
  },
  {
    label: t('tools.hash-text.encoding.hex'),
    value: 'Hex',
  },
  {
    label: t('tools.hash-text.encoding.base64'),
    value: 'Base64',
  },
  {
    label: t('tools.hash-text.encoding.base64url'),
    value: 'Base64url',
  },
]);
</script>

<template>
  <div min-w-0 w-full flex flex-col gap-4>
    <c-input-text
      v-model:value="plainText"

      :placeholder="t('tools.hmac-generator.plainTextPlaceholder')"
      rows="3"
      raw-text autosize multiline
      test-id="message"
      :label="t('tools.hmac-generator.plainText')"
    />
    <c-input-text
      v-model:value="secret" test-id="secret" type="password" autocomplete="new-password"
      raw-text
      :placeholder="t('tools.hmac-generator.secretKeyPlaceholder')"
      :label="t('tools.hmac-generator.secretKey')"
      clearable
    />

    <div class="selectors">
      <label>
        {{ t('tools.hmac-generator.hashingFunction') }}
        <select v-model="hashFunction" data-test-id="algo">
          <option v-for="name in Object.keys(algos)" :key="name">{{ name }}</option>
        </select>
      </label>
      <label>
        {{ t('tools.hmac-generator.outputEncoding') }}
        <select v-model="encoding" data-test-id="encoding">
          <option v-for="opt in encodingOptions" :key="opt.value" :value="opt.value">{{ opt.label }}</option>
        </select>
      </label>
    </div>
    <c-input-text
      v-if="hmac" test-id="result" :value="hmac" raw-text multiline autosize readonly monospace
      :label="t('tools.hmac-generator.hmacLabel')"
    />
    <div flex flex-wrap justify-center gap-2>
      <c-button v-if="hmac" data-test-id="copy" @click="copy()">
        {{ t('tools.hmac-generator.copyHmac') }}
      </c-button>
      <c-button data-test-id="clear" @click="clear">
        {{ t('common.clear') }}
      </c-button>
    </div>
  </div>
</template>

<style scoped>
.selectors {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 190px), 1fr));
  gap: 12px;
}
select {
  display: block;
  width: 100%;
  margin-top: 4px;
  background: transparent;
  color: inherit;
  padding: 8px;
  border: 1px solid #8888;
  border-radius: 6px;
}
option {
  color: CanvasText;
  background: Canvas;
}
</style>
