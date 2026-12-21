<script setup lang="ts">
import { maskLines } from './string-obfuscator.model';
import { useCopy } from '@/composable/copy';

const { t } = useI18n();
const str = ref('DEMO12345678');
const keepFirst = ref('4');
const keepLast = ref('4');
const keepSpace = ref(true);
const result = computed(() => maskLines(str.value, keepFirst.value, keepLast.value, keepSpace.value));
const { copy } = useCopy({ source: () => result.value.value, text: () => t('common.copied') });
</script>

<template>
  <div flex flex-col gap-3>
    <c-input-text
      v-model:value="str" raw-text clearable multiline monospace
      :placeholder="t('tools.string-obfuscator.inputPlaceholder')" :label="t('tools.string-obfuscator.inputLabel')"
    />
    <div grid grid-cols-2 gap-3>
      <c-input-text v-model:value="keepFirst" raw-text placeholder="0" :label="t('tools.string-obfuscator.keepFirst')" />
      <c-input-text v-model:value="keepLast" raw-text placeholder="0" :label="t('tools.string-obfuscator.keepLast')" />
    </div>
    <n-checkbox v-model:checked="keepSpace">
      {{ t('tools.string-obfuscator.keepSpaces') }}
    </n-checkbox>
    <div v-if="result.notice" role="status">
      {{ t(`tools.string-obfuscator.${result.notice}`) }}
    </div>
    <c-input-text :value="result.value" :label="t('tools.string-obfuscator.output')" readonly raw-text monospace multiline placeholder="—" />
    <div flex justify-center>
      <c-button :disabled="!result.value" :aria-disabled="!result.value" @click="copy()">
        {{ t('tools.string-obfuscator.copy') }}
      </c-button>
    </div>
  </div>
</template>
