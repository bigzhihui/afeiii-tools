<script setup lang="ts">
import { evaluateExpression } from './math-evaluator.service';
import { useCopy } from '@/composable/copy';

const { t } = useI18n();
const expression = ref('');
const result = computed(() => evaluateExpression(expression.value));
const { copy } = useCopy({ source: () => result.value.value, text: () => t('common.copied') });
</script>

<template>
  <div>
    <c-input-text
      v-model:value="expression" rows="3" raw-text clearable multiline monospace
      :label="t('tools.math-evaluator.expression')" :placeholder="t('tools.math-evaluator.inputPlaceholder')"
    />
    <div v-if="result.error" mt-3 role="status">
      {{ t(`tools.math-evaluator.${result.error}`) }}
    </div>
    <c-card v-if="result.value" :title="t('tools.math-evaluator.result')" mt-4>
      <pre m-0 mb-3 max-h-80 overflow-auto whitespace-pre-wrap break-all>{{ result.value }}</pre>
      <c-button @click="copy()">
        {{ t('common.copy') }}
      </c-button>
    </c-card>
  </div>
</template>
