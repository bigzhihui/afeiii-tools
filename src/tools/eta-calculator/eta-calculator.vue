<script setup lang="ts">
import { format } from 'date-fns';
import { estimate, formatMsDuration } from './eta-calculator.service';

const { t, locale } = useI18n();
const total = ref('186');
const units = ref('3');
const interval = ref('5');
const multipliers = { milliseconds: 1, seconds: 1000, minutes: 60000, hours: 3600000, days: 86400000 };
const multiplier = ref(multipliers.minutes);
const localNow = () => format(new Date(), 'yyyy-MM-dd\'T\'HH:mm:ss');
const start = ref(localNow());
const result = computed(() => estimate(total.value, units.value, interval.value, multiplier.value, start.value));
</script>

<template>
  <div flex flex-col gap-4>
    <c-input-text v-model:value="total" :label="t('tools.eta-calculator.total')" placeholder="186" raw-text />
    <div grid gap-3 sm:grid-cols-3>
      <c-input-text v-model:value="units" :label="t('tools.eta-calculator.unitsPerSpan')" placeholder="3" raw-text />
      <c-input-text v-model:value="interval" :label="t('tools.eta-calculator.interval')" placeholder="5" raw-text />
      <label>
        {{ t('tools.eta-calculator.unit') }}
        <select v-model="multiplier">
          <option v-for="(value, key) in multipliers" :key="key" :value="value">
            {{ t(`tools.eta-calculator.units.${key}`) }}
          </option>
        </select>
      </label>
    </div>
    <div flex flex-wrap items-end gap-2>
      <label min-w-0 flex-1>
        {{ t('tools.eta-calculator.startedAt') }}
        <input v-model="start" type="datetime-local" step="1">
      </label>
      <c-button @click="start = localNow()">
        {{ t('tools.eta-calculator.now') }}
      </c-button>
    </div>
    <div v-if="result.error" role="status">
      {{ t(`tools.eta-calculator.${result.error}`) }}
    </div>
    <template v-else-if="result.duration !== undefined">
      <c-card :title="t('tools.eta-calculator.totalDuration')">
        <span-copyable :value="formatMsDuration(result.duration, locale)" />
      </c-card>
      <c-card :title="t('tools.eta-calculator.itWillEnd')">
        <span-copyable :value="result.end" />
      </c-card>
    </template>
  </div>
</template>

<style scoped>
input, select {
  display: block;
  box-sizing: border-box;
  width: 100%;
  min-width: 0;
  height: 36px;
  margin-top: 5px;
  padding: 0 8px;
  border: 1px solid #8886;
  border-radius: 4px;
  color: inherit;
  background: transparent;
  font: inherit;
}
option {
  color: CanvasText;
  background: Canvas;
}
</style>
