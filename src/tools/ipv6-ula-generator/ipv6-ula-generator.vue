<script setup lang="ts">
import { SHA1 } from 'crypto-js';
import InputCopyable from '@/components/InputCopyable.vue';
import { normalizeMac } from '@/utils/macAddress';

const { t } = useI18n();
const input = ref('02:00:00:12:34:56');
const address = computed(() => normalizeMac(input.value, 'full'));
const prefix = ref('');

function refresh() {
  if (!address.value) {
    prefix.value = '';
    return;
  }

  const id = SHA1(Date.now() + address.value).toString().slice(-10);
  prefix.value = `fd${id.slice(0, 2)}:${id.slice(2, 6)}:${id.slice(6)}`;
}
watch(address, refresh, { immediate: true });

const sections = computed(() => ({
  ula: `${prefix.value}::/48`,
  firstBlock: `${prefix.value}::/64`,
  lastBlock: `${prefix.value}:ffff::/64`,
}));
</script>

<template>
  <div flex flex-col gap-4>
    <c-input-text
      v-model:value="input" placeholder="02:00:00:12:34:56" clearable
      :label="t('tools.ipv6-ula-generator.inputLabel')" raw-text
    />
    <div v-if="!prefix" role="status">
      {{ t('tools.ipv6-ula-generator.invalid') }}
    </div>
    <template v-else>
      <InputCopyable
        v-for="(value, key) in sections" :key="key" :value="value" :test-id="key"
        :label="t(`tools.ipv6-ula-generator.sections.${key}`)" readonly
      />
    </template>
    <div flex justify-center>
      <c-button data-test-id="refresh" :disabled="!prefix" :aria-disabled="!prefix" @click="refresh">
        {{ t('common.refresh') }}
      </c-button>
    </div>
  </div>
</template>
