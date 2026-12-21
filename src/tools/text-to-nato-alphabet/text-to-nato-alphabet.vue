<script setup lang="ts">
import { textToNatoAlphabet } from './text-to-nato-alphabet.service';
import { useCopy } from '@/composable/copy';

const { t } = useI18n();
const input = ref('');
const natoText = computed(() => textToNatoAlphabet({ text: input.value }));
const { copy } = useCopy({ source: natoText, text: () => t('common.copied') });
</script>

<template>
  <div>
    <c-input-text
      v-model:value="input" raw-text clearable multiline rows="3" mb-4
      :label="t('tools.text-to-nato-alphabet.inputLabel')" :placeholder="t('tools.text-to-nato-alphabet.inputPlaceholder')"
    />
    <c-input-text
      :value="natoText" :label="t('tools.text-to-nato-alphabet.outputLabel')"
      placeholder="—" multiline rows="4" readonly raw-text monospace
    />
    <div mt-3 flex justify-center>
      <c-button :disabled="!natoText" :aria-disabled="!natoText" @click="copy()">
        {{ t('common.copy') }}
      </c-button>
    </div>
  </div>
</template>
