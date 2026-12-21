<script setup lang="ts">
import { type Scale, convertTemperature, scales } from './temperature-converter.models';
import { useCopy } from '@/composable/copy';

const { t } = useI18n();
const source = ref<Scale>('celsius');
const input = ref('0');
const result = computed(() => convertTemperature(source.value, input.value));
const { copy } = useCopy({ text: () => t('common.copied') });

function update(key: Scale, text: string) {
  source.value = key;
  input.value = text;
}
</script>

<template>
  <div grid gap-4 sm:grid-cols-2>
    <div v-for="({ unit }, key) in scales" :key="key" min-w-0>
      <c-input-text
        :value="result.values[key] ?? ''" :label="`${t(`tools.temperature-converter.units.${key}`)} (${unit})`"
        :data-test-id="key" raw-text placeholder="—" @update:value="update(key, $event)"
      >
        <template #suffix>
          <c-button
            circle variant="text" size="small" :aria-label="`${t('common.copy')} ${unit}`"
            :disabled="!!result.error || !result.values[key]?.trim()" :aria-disabled="!!result.error || !result.values[key]?.trim()"
            @click="copy(result.values[key])"
          >
            <icon-mdi-content-copy />
          </c-button>
        </template>
      </c-input-text>
      <div v-if="key === source && result.error" mt-2 role="status">
        {{ t(`tools.temperature-converter.${result.error}`) }}
      </div>
    </div>
  </div>
</template>
