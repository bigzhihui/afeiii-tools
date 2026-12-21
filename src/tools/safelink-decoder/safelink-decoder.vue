<script setup lang="ts">
import { decodeSafeLinksURL } from './safelink-decoder.service';
import { useCopy } from '@/composable/copy';

const { t } = useI18n();
const input = ref('');
const output = computed(() => {
  if (!input.value.trim()) {
    return '';
  }
  try {
    return decodeSafeLinksURL(input.value);
  }
  catch {
    return '';
  }
});
const { copy } = useCopy({ source: output, text: () => t('common.copied') });
</script>

<template>
  <div flex flex-col gap-3>
    <c-input-text
      v-model:value="input" raw-text clearable multiline rows="4"
      :placeholder="t('tools.safelink-decoder.inputPlaceholder')" :label="t('tools.safelink-decoder.inputLabel')"
    />
    <div v-if="input.trim() && !output" role="status">
      {{ t('tools.safelink-decoder.invalid') }}
    </div>
    <c-input-text
      :value="output" raw-text readonly multiline rows="3" monospace placeholder="—"
      :label="t('tools.safelink-decoder.outputLabel')"
    />
    <div>{{ t('tools.safelink-decoder.notice') }}</div>
    <div flex justify-center>
      <c-button data-test-id="copy" :disabled="!output" :aria-disabled="!output" @click="copy()">
        {{ t('common.copy') }}
      </c-button>
    </div>
  </div>
</template>
