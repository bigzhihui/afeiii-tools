<script setup lang="ts">
import { percentage } from './percentage-calculator.service';

const { t } = useI18n();
const cards = [
  { key: 'amount', ids: ['percentageX', 'percentageY', 'percentageResult'] },
  { key: 'share', ids: ['numberX', 'numberY', 'numberResult'] },
  { key: 'change', ids: ['numberFrom', 'numberTo', 'percentageIncreaseDecrease'] },
] as const;

const rows = cards.map(({ key, ids }) => {
  const fields = reactive(['', '']);
  const result = computed(() => percentage(key, fields[0], fields[1]));
  return reactive({ key, ids, fields, result });
});
</script>

<template>
  <div>
    <c-card v-for="{ key, ids, fields, result } in rows" :key="key" mb-3 :title="t(`tools.percentage-calculator.${key}.title`)">
      <div grid gap-3 sm:grid-cols-2>
        <c-input-text
          v-for="(field, i) in ['first', 'second']" :key="field" v-model:value="fields[i]"
          :data-test-id="ids[i]" :label="t(`tools.percentage-calculator.${key}.${field}`)" placeholder="" raw-text
        />
      </div>
      <input-copyable
        readonly mt-3 :value="result.value" :data-test-id="ids[2]" :copy-disabled="!result.value"
        :label="t(`tools.percentage-calculator.${key}.result`)" placeholder="—"
      />
      <div v-if="result.error" mt-2 role="status">
        {{ t(`tools.percentage-calculator.${result.error}`) }}
      </div>
    </c-card>
  </div>
</template>
