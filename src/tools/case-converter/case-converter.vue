<script setup lang="ts">
import { convertCase } from './case-converter.service';
import InputCopyable from '@/components/InputCopyable.vue';
import { useStyleStore } from '@/stores/style.store';

const styleStore = useStyleStore();
const input = ref('HTTPServer2 order_id64');
const formats = computed(() => convertCase(input.value));
const alignment = computed(() => styleStore.isSmallScreen
  ? {}
  : { labelPosition: 'left', labelWidth: '170px', labelAlign: 'right' } as const);
</script>

<template>
  <c-card>
    <c-input-text
      v-model:value="input"
      :label="$t('tools.case-converter.inputLabel')"
      :placeholder="$t('tools.case-converter.inputPlaceholder')"
      test-id="case-input"
      raw-text
      clearable
      v-bind="alignment"
    />

    <div my-16px divider />

    <InputCopyable
      v-for="(value, key) in formats"
      :key="key"
      :test-id="`case-${key}`"
      :value="value"
      :label="$t(`tools.case-converter.formats.${key}`)"
      :copy-disabled="!value"
      placeholder="—"
      readonly
      v-bind="alignment"
      mb-2
    />
  </c-card>
</template>
