<script setup lang="ts">
import { formatIpv4 } from './ipv4-address-converter.service';
import { useStyleStore } from '@/stores/style.store';

const styleStore = useStyleStore();
const rawIpAddress = useStorage('ipv4-converter:ip', '192.168.1.1');
const result = computed(() => formatIpv4(rawIpAddress.value));
const sections = ['decimal', 'hexadecimal', 'binary', 'ipv6', 'ipv6Short'] as const;
</script>

<template>
  <div>
    <c-input-text
      v-model:value="rawIpAddress"
      :label="$t('tools.ipv4-address-converter.inputLabel')"
      :placeholder="$t('tools.ipv4-address-converter.inputPlaceholder')"
      test-id="ip-address"
      raw-text
      clearable
    />
    <n-alert v-if="rawIpAddress.trim() && !result" type="error" mt-3>
      {{ $t('tools.ipv4-address-converter.invalidAddress') }}
    </n-alert>

    <n-divider />

    <input-copyable
      v-for="key in sections"
      :key="key"
      :label="$t(`tools.ipv4-address-converter.sections.${key}`)"
      :label-position="styleStore.isSmallScreen ? 'top' : 'left'"
      :label-width="styleStore.isSmallScreen ? 'auto' : '160px'"
      :label-align="styleStore.isSmallScreen ? 'left' : 'right'"
      :multiline="styleStore.isSmallScreen && (key === 'binary' || key === 'ipv6')"
      rows="2"
      :test-id="key"
      :value="result?.[key] ?? ''"
      :copy-disabled="!result"
      :placeholder="$t('tools.ipv4-address-converter.resultPlaceholder')"
      readonly
      raw-text
      mb-2
    />
  </div>
</template>
