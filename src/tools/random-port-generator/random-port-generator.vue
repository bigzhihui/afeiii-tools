<script setup lang="ts">
import { generatePort } from './random-port-generator.model';
import { useCopy } from '@/composable/copy';
import { generationCount } from '@/utils/generation-count';

const { t } = useI18n();
const min = ref('1024');
const max = ref('65535');
const port = ref('');

function refresh() {
  const value = generatePort(generationCount(min.value, 65535), generationCount(max.value, 65535));
  port.value = value === null ? '' : String(value);
}
watch([min, max], refresh, { immediate: true });

const { copy } = useCopy({ source: port, text: () => t('common.copied') });
</script>

<template>
  <c-card>
    <div grid grid-cols-2 gap-3>
      <c-input-text v-model:value="min" :label="t('tools.random-port-generator.min')" placeholder="1024" raw-text />
      <c-input-text v-model:value="max" :label="t('tools.random-port-generator.max')" placeholder="65535" raw-text />
    </div>
    <div v-if="port" my-5 text-center text-3xl data-test-id="port">
      {{ port }}
    </div>
    <p v-else role="status">
      {{ t('tools.random-port-generator.invalid') }}
    </p>
    <div flex justify-center gap-3>
      <c-button data-test-id="copy" :disabled="!port" :aria-disabled="!port" @click="copy()">
        {{ t('common.copy') }}
      </c-button>
      <c-button data-test-id="refresh" :disabled="!port || min === max" :aria-disabled="!port || min === max" @click="refresh">
        {{ t('common.refresh') }}
      </c-button>
    </div>
    <p mb-0>
      {{ t('tools.random-port-generator.notice') }}
    </p>
  </c-card>
</template>
