<script setup lang="ts">
import { MD5, RIPEMD160, SHA1, SHA224, SHA256, SHA384, SHA512 } from 'crypto-js';

import InputCopyable from '../../components/InputCopyable.vue';
import type { Encoding } from './hash-text.service';
import { formatDigest, keccak512, normalizeEncoding } from './hash-text.service';
import { useQueryParam } from '@/composable/queryParams';

const algos = {
  MD5,
  SHA1,
  SHA256,
  SHA224,
  SHA512,
  SHA384,
  'Keccak-512': keccak512,
  RIPEMD160,
} as const;

const algoNames = Object.keys(algos) as (keyof typeof algos)[];
const queryEncoding = useQueryParam<string>({ defaultValue: 'Hex', name: 'encoding' });
const encoding = computed({
  get: () => normalizeEncoding(queryEncoding.value),
  set: (value: Encoding) => { queryEncoding.value = value; },
});
const clearText = ref('');

const { t, locale } = useI18n();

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

const digests = computed(() => algoNames.map(name => ({
  name,
  value: formatDigest(algos[name](clearText.value), encoding.value),
})));
</script>

<template>
  <div>
    <c-card>
      <c-input-text
        v-model:value="clearText"
        multiline
        raw-text
        :placeholder="t('tools.hash-text.inputPlaceholder')"
        rows="3"
        autosize
        autofocus
        :label="t('tools.hash-text.inputLabel')"
      />

      <n-divider />

      <c-select
        :key="locale"
        v-model:value="encoding"
        mb-4
        :label="t('tools.hash-text.digestEncoding')"
        :options="encodingOptions"
      />

      <div v-for="{ name, value } in digests" :key="name" :data-algorithm="name" style="margin: 5px 0">
        <n-input-group>
          <n-input-group-label style="flex: 0 0 120px">
            {{ name }}
          </n-input-group-label>
          <InputCopyable :value="value" :label="name" class="digest" placeholder=" " readonly />
        </n-input-group>
      </div>
    </c-card>
  </div>
</template>

<style scoped>
.digest :deep(label) {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
}
</style>
