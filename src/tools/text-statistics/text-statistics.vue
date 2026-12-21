<script setup lang="ts">
import { getTextStatistics } from './text-statistics.service';

const text = ref('');
const stats = computed(() => getTextStatistics(text.value));
const labels = {
  characters: 'characterCount',
  han: 'hanCount',
  words: 'wordCount',
  codePoints: 'codePointCount',
  lines: 'lineCount',
  bytes: 'byteSize',
} as const;
</script>

<template>
  <c-card>
    <c-input-text
      v-model:value="text"
      multiline
      raw-text
      :label="$t('tools.text-statistics.inputLabel')"
      :placeholder="$t('tools.text-statistics.inputPlaceholder')"
      rows="5"
    />

    <dl class="statistics">
      <div v-for="(label, key) in labels" :key="key">
        <dt>{{ $t(`tools.text-statistics.${label}`) }}</dt>
        <dd :data-stat="key">
          {{ stats[key] ?? '—' }}
        </dd>
      </div>
    </dl>
    <p v-if="stats.characters === null">
      {{ $t('tools.text-statistics.fallback') }}
    </p>
  </c-card>
</template>

<style scoped>
.statistics {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(120px, 100%), 1fr));
  gap: 16px;
  margin: 20px 0 0;
}

dt { opacity: 0.8; }
dd {
  margin: 4px 0 0;
  font-size: 22px;
  font-variant-numeric: tabular-nums;
  overflow-wrap: anywhere;
}
</style>
