<script setup lang="ts">
import db from 'oui-data';
import { macKind, normalizeMac } from '@/utils/macAddress';
import { useCopy } from '@/composable/copy';

const { t } = useI18n();
const input = ref('20:37:06:12:34:56');
const address = computed(() => normalizeMac(input.value, 'lookup'));
const vendor = computed(() => {
  const hex = address.value;
  return hex && macKind(hex) === 'global' ? (db as Record<string, string>)[hex.slice(0, 6)] ?? '' : '';
});
const notice = computed(() => {
  if (!input.value.trim() || vendor.value) {
    return '';
  }
  if (!address.value) {
    return 'invalid';
  }
  const kind = macKind(address.value);
  return kind === 'global' ? 'unknownVendor' : kind;
});
const { copy } = useCopy({ source: vendor, text: () => t('common.copied') });
</script>

<template>
  <div flex flex-col gap-4>
    <c-input-text
      v-model:value="input" :label="t('tools.mac-address-lookup.inputLabel')"
      placeholder="20:37:06:12:34:56" clearable raw-text
    />
    <div v-if="notice" role="status">
      {{ t(`tools.mac-address-lookup.${notice}`) }}
    </div>
    <c-card v-if="vendor" :title="t('tools.mac-address-lookup.vendorInfo')">
      <div mb-2>
        OUI · {{ address?.slice(0, 6) }}
      </div>
      <div whitespace-pre-wrap break-words data-test-id="vendor">
        {{ vendor }}
      </div>
    </c-card>
    <div flex justify-center>
      <c-button data-test-id="copy" :disabled="!vendor" :aria-disabled="!vendor" @click="copy()">
        {{ t('tools.mac-address-lookup.copyButton') }}
      </c-button>
    </div>
  </div>
</template>
