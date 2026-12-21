<script setup lang="ts">
import { Plus, Trash } from '@vicons/tabler';
import { useStorage } from '@vueuse/core';
import { useI18n } from 'vue-i18n';

import { arrayToMarkdownTable, summarize } from './benchmark-builder.models';
import DynamicValues from './dynamic-values.vue';
import { useCopy } from '@/composable/copy';

const { t } = useI18n();

interface Suite { title: string; data: (number | null)[] }
const suites = useStorage<Suite[]>('benchmark-builder:suites', [
  { title: '', data: [5, 10] },
  { title: '', data: [8, 12] },
]);
const unit = useStorage('benchmark-builder:unit', '');
const emptySuite = (): Suite => ({ title: '', data: [null] });
const name = (index: number) => `${t('tools.benchmark-builder.suiteName')} ${index + 1}`;
const round = (n: number) => n && (n < 0.001 || n >= 1e12) ? n.toExponential(3) : String(Math.round(n * 1000) / 1000);

const summaries = computed(() => suites.value.map(({ data }) => summarize(data)));
const results = computed(() => {
  const u = unit.value.trim();
  const rows = summaries.value.flatMap((stats, i) => stats ? [{ ...stats, title: suites.value[i].title.trim() || name(i) }] : [])
    .sort((a, b) => a.mean - b.mean);
  return rows.map(({ mean, variance, size, title }, index) => {
    const best = rows[0].mean;
    const ratio = best && Number.isFinite(mean / best) ? `, ×${round(mean / best)}` : '';
    const difference = mean > best ? ` (+${round(mean - best)}${u}${ratio})` : '';
    return {
      position: index + 1,
      title,
      mean: `${round(mean)}${u}${difference}`,
      variance: `${round(variance)}${u}${u ? '²' : ''}`,
      size,
    };
  });
});

function reset() {
  suites.value = [emptySuite(), emptySuite()];
  unit.value = '';
}

const { copy } = useCopy({ text: () => t('common.copied') });

const header = computed(() => ({
  position: t('tools.benchmark-builder.headers.position'),
  title: t('tools.benchmark-builder.headers.title'),
  size: t('tools.benchmark-builder.headers.size'),
  mean: t('tools.benchmark-builder.headers.mean'),
  variance: t('tools.benchmark-builder.headers.variance'),
}));

function copyAsMarkdown() {
  copy(arrayToMarkdownTable({ data: results.value, headerMap: header.value }));
}

function copyAsBulletList() {
  const bulletList = results.value
    .flatMap(({ title, ...sections }) => {
      return [
        ` - ${title}`,
        ...Object.entries(sections).map(
          ([key, value]) => `    - ${header.value[key as keyof typeof header.value] ?? key}: ${value}`,
        ),
      ];
    })
    .join('\n');

  copy(bulletList);
}
</script>

<template>
  <div mb-5 w-full flex flex-wrap justify-center gap-12px>
    <div v-for="(suite, index) of suites" :key="index" style="width: 294px; max-width: 100%">
      <c-card>
        <c-input-text
          v-model:value="suite.title"
          :label="$t('tools.benchmark-builder.suiteName')"
          :placeholder="name(index)"
          clearable
        />

        <n-divider />
        <n-form-item :label="$t('tools.benchmark-builder.suiteValues')" :show-feedback="false">
          <DynamicValues v-model:values="suite.data" :group="suite.title || name(index)" />
        </n-form-item>
        <div v-if="!summaries[index]" role="status" mt-2>
          {{ $t('tools.benchmark-builder.excluded') }}
        </div>
      </c-card>

      <div flex justify-center>
        <c-button v-if="suites.length > 1" variant="text" @click="suites.splice(index, 1)">
          <n-icon :component="Trash" depth="3" mr-2 size="18" />
          {{ $t('tools.benchmark-builder.deleteSuite') }}
        </c-button>
        <c-button
          variant="text"
          @click="suites.splice(index + 1, 0, emptySuite())"
        >
          <n-icon :component="Plus" depth="3" mr-2 size="18" />
          {{ $t('tools.benchmark-builder.addSuite') }}
        </c-button>
      </div>
    </div>
  </div>

  <div min-w-0 w-full>
    <div style="max-width: 600px; margin: 0 auto">
      <div mx-auto max-w-sm flex flex-wrap justify-center gap-3>
        <c-input-text
          v-model:value="unit"
          :placeholder="$t('tools.benchmark-builder.unitPlaceholder')"
          :label="$t('tools.benchmark-builder.unit')"
          label-position="left"
          mb-4
        />

        <c-button data-test-id="reset" @click="reset">
          {{ $t('tools.benchmark-builder.resetSuites') }}
        </c-button>
      </div>

      <div v-if="results.length" data-test-id="results" overflow-x-auto>
        <c-table :description="t('tools.benchmark-builder.title')" :data="results" :headers="header" />
      </div>

      <div v-if="results.length" mt-5 flex flex-wrap justify-center gap-3>
        <c-button data-test-id="markdown" @click="copyAsMarkdown()">
          {{ $t('tools.benchmark-builder.copyMarkdown') }}
        </c-button>
        <c-button @click="copyAsBulletList()">
          {{ $t('tools.benchmark-builder.copyBulletList') }}
        </c-button>
      </div>
    </div>
  </div>
</template>

<style scoped>
:deep(th), :deep(td) {
  padding: 10px 7px;
  overflow-wrap: anywhere;
}
:deep(th) {
  white-space: nowrap;
}
@media (max-width: 480px) {
  :deep(th), :deep(td) {
    padding: 9px 4px;
    font-size: 12px;
  }
}
</style>
