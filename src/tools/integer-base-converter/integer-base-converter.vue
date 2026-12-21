<script setup lang="ts">
import { formatInteger, isBase, parseInteger } from './integer-base-converter.model';
import InputCopyable from '@/components/InputCopyable.vue';
import { useStyleStore } from '@/stores/style.store';
import { withDefaultOnError } from '@/utils/defaults';

const styleStore = useStyleStore();
const alignment = computed(() => styleStore.isSmallScreen
  ? {}
  : { labelPosition: 'left', labelWidth: '160px', labelAlign: 'right' } as const);

const input = ref('42');
const inputBase = ref('10');
const outputBase = ref('36');

function readBase(text: string) {
  return /^\d+$/.test(text.trim()) ? Number(text) : Number.NaN;
}

const from = computed(() => readBase(inputBase.value));
const to = computed(() => readBase(outputBase.value));
const parsed = computed(() => withDefaultOnError(() => parseInteger(input.value, from.value), undefined));
const outputs = { binary: 2, octal: 8, decimal: 10, hex: 16, base64: 64 };

function result(base: number) {
  return parsed.value === undefined || !isBase(base) ? '' : formatInteger(parsed.value, base);
}
</script>

<template>
  <c-card>
    <c-input-text
      v-model:value="input"
      :label="$t('tools.integer-base-converter.inputNumber')"
      :placeholder="$t('tools.integer-base-converter.inputPlaceholder')"
      test-id="integer"
      raw-text
      clearable
      mb-2
      v-bind="alignment"
    />
    <c-input-text
      v-model:value="inputBase"
      :label="$t('tools.integer-base-converter.inputBase')"
      :placeholder="$t('tools.integer-base-converter.inputBasePlaceholder')"
      test-id="from-base"
      raw-text
      v-bind="alignment"
    />
    <n-alert v-if="!isBase(from)" type="error" mt-3>
      {{ $t('tools.integer-base-converter.invalidBase') }}
    </n-alert>
    <n-alert v-else-if="input.trim() && parsed === undefined" type="error" mt-3>
      {{ $t('tools.integer-base-converter.invalidNumber', [from]) }}
    </n-alert>

    <n-divider />
    <InputCopyable
      v-for="(base, key) in outputs"
      :key="key"
      :test-id="`base-${base}`"
      :label="$t(`tools.integer-base-converter.${key}`)"
      :value="result(base)"
      :copy-disabled="parsed === undefined"
      placeholder="—"
      readonly
      mb-2
      v-bind="alignment"
    />

    <n-divider />
    <c-input-text
      v-model:value="outputBase"
      :label="$t('tools.integer-base-converter.custom')"
      :placeholder="$t('tools.integer-base-converter.inputBasePlaceholder')"
      test-id="to-base"
      raw-text
      mb-2
      v-bind="alignment"
    />
    <n-alert v-if="!isBase(to)" type="error">
      {{ $t('tools.integer-base-converter.invalidBase') }}
    </n-alert>
    <InputCopyable
      v-else
      :value="result(to)"
      :label="$t('tools.integer-base-converter.customPlaceholder', [to])"
      :copy-disabled="parsed === undefined"
      test-id="base-custom"
      placeholder="—"
      readonly
      v-bind="alignment"
    />
  </c-card>
</template>
