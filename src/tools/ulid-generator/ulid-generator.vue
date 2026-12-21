<script setup lang="ts">
import { formatUlids, generateUlids } from './ulid-generator.service';
import GenerationCount from '@/components/GenerationCount.vue';
import { useCopy } from '@/composable/copy';
import { generationCount } from '@/utils/generation-count';

const { t } = useI18n();
const amount = useStorage('ulid-generator-amount', '1');
const count = computed(() => generationCount(amount.value, 100));
const format = useStorage('ulid-generator-format', 'raw');
const ids = ref<string[]>([]);
function refresh() {
  ids.value = count.value ? generateUlids(count.value) : [];
}
watch(count, refresh, { immediate: true });
const ulids = computed(() => formatUlids(ids.value, format.value));
const { copy } = useCopy({ source: ulids, text: () => t('common.copied') });
</script>

<template>
  <div flex flex-col gap-3>
    <GenerationCount v-model:value="amount" :max="100" :label="t('tools.ulid-generator.quantity')" />
    <div v-if="!count" role="status">
      {{ t('tools.ulid-generator.invalidCount') }}
    </div>
    <div>{{ t('tools.ulid-generator.format') }}</div>
    <div flex flex-wrap gap-2>
      <c-button
        v-for="key in ['raw', 'json']" :key="key"
        :aria-pressed="format === key" :type="format === key ? 'primary' : 'default'" @click="format = key"
      >
        {{ t(`tools.ulid-generator.formats.${key}`) }}
      </c-button>
    </div>
    <c-card data-test-id="ulids">
      <pre m-0 max-h-80 overflow-auto whitespace-pre-wrap break-all>{{ ulids }}</pre>
    </c-card>
    <div flex justify-center gap-2>
      <c-button data-test-id="refresh" :disabled="!ulids" :aria-disabled="!ulids" @click="refresh">
        {{ t('common.refresh') }}
      </c-button>
      <c-button :disabled="!ulids" :aria-disabled="!ulids" @click="copy()">
        {{ t('common.copy') }}
      </c-button>
    </div>
  </div>
</template>
