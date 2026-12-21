<script setup lang="ts">
import { useRafFn } from '@vueuse/core';
import { elapsedMs, formatMs } from './chronometer.service';
import { useCopy } from '@/composable/copy';

const { t } = useI18n();
const counter = ref(0);
const laps = ref<number[]>([]);
let accumulated = 0;
let started = 0;

function sample() {
  counter.value = elapsedMs(accumulated, started, performance.now());
}
const { pause, resume, isActive } = useRafFn(sample, { immediate: false });

function toggle() {
  if (isActive.value) {
    sample();
    pause();
    accumulated = counter.value;
  }
  else {
    started = performance.now();
    resume();
  }
}

function lap() {
  sample();
  laps.value.push(Math.floor(counter.value));
}

function reset() {
  pause();
  accumulated = 0;
  counter.value = 0;
  laps.value = [];
}

const { copy } = useCopy({ source: () => formatMs(counter.value), text: () => t('common.copied') });
</script>

<template>
  <div>
    <c-card>
      <div class="duration" role="timer" :aria-label="t('tools.chronometer.elapsed')">
        {{ formatMs(counter) }}
      </div>
    </c-card>
    <div my-4 flex flex-wrap justify-center gap-2>
      <c-button :type="isActive ? 'warning' : 'primary'" data-test-id="toggle" @click="toggle">
        {{ isActive ? t('tools.chronometer.stop') : counter ? t('tools.chronometer.resume') : t('tools.chronometer.start') }}
      </c-button>
      <c-button :disabled="!isActive" :aria-disabled="!isActive" data-test-id="lap" @click="lap">
        {{ t('tools.chronometer.lap') }}
      </c-button>
      <c-button data-test-id="reset" @click="reset">
        {{ t('tools.chronometer.reset') }}
      </c-button>
      <c-button data-test-id="copy" @click="copy()">
        {{ t('common.copy') }}
      </c-button>
    </div>
    <div v-if="laps.length" overflow-auto>
      <n-table size="small">
        <thead>
          <tr>
            <th>{{ t('tools.chronometer.index') }}</th>
            <th>{{ t('tools.chronometer.split') }}</th>
            <th>{{ t('tools.chronometer.elapsed') }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(total, i) in laps" :key="i">
            <td>{{ i + 1 }}</td>
            <td><span-copyable :value="formatMs(total - (laps[i - 1] ?? 0))" /></td>
            <td><span-copyable :value="formatMs(total)" /></td>
          </tr>
        </tbody>
      </n-table>
    </div>
  </div>
</template>

<style scoped>
.duration {
  text-align: center;
  font-size: clamp(22px, 6vw, 40px);
  font-family: monospace;
  margin: 16px 0;
}
</style>
