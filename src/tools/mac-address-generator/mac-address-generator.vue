<script setup lang="ts">
import { formatBatch, generateBatch } from './mac-adress-generator.models';
import GenerationCount from '@/components/GenerationCount.vue';
import { useCopy } from '@/composable/copy';
import { generationCount } from '@/utils/generation-count';
import { normalizeMac } from '@/utils/macAddress';

const { t } = useI18n();
const amount = useStorage('mac-address-generator-amount', '1');
const input = useStorage('mac-address-generator-prefix', '02:00:00');
const separator = useStorage('mac-address-generator-separator', ':');
const separators = [':', '-', '.', ''];
if (!separators.includes(separator.value)) {
  separator.value = ':';
}
const lowercase = ref(false);
const count = computed(() => generationCount(amount.value, 100));
const prefix = computed(() => normalizeMac(input.value, 'prefix'));
const addresses = ref<string[]>([]);
function refresh() {
  addresses.value = prefix.value === null ? [] : generateBatch(prefix.value, count.value);
}
watch([prefix, count], refresh, { immediate: true });
const output = computed(() => formatBatch(addresses.value, separator.value, lowercase.value));
const { copy } = useCopy({ source: output, text: () => t('common.copied') });
</script>

<template>
  <div flex flex-col gap-3>
    <GenerationCount v-model:value="amount" :max="100" :label="t('tools.mac-address-generator.quantity')" />
    <c-input-text
      v-model:value="input" test-id="prefix" :label="t('tools.mac-address-generator.prefixLabel')"
      :placeholder="t('tools.mac-address-generator.prefixPlaceholder')" clearable raw-text
    />
    <div v-if="!output" role="status">
      {{ count ? t('tools.mac-address-generator.invalidPrefix') : t('tools.mac-address-generator.invalidCount') }}
    </div>
    <div>{{ t('tools.mac-address-generator.caseLabel') }}</div>
    <div flex flex-wrap gap-2>
      <c-button
        v-for="key in ['uppercase', 'lowercase']" :key="key" :data-test-id="key"
        :type="lowercase === (key === 'lowercase') ? 'primary' : 'default'"
        :aria-pressed="lowercase === (key === 'lowercase')" @click="lowercase = key === 'lowercase'"
      >
        {{ t(`tools.mac-address-generator.cases.${key}`) }}
      </c-button>
    </div>
    <div>{{ t('tools.mac-address-generator.separatorLabel') }}</div>
    <div flex flex-wrap gap-2>
      <c-button
        v-for="(sep, i) in separators" :key="sep" :data-test-id="`sep-${i}`"
        :type="separator === sep ? 'primary' : 'default'" :aria-pressed="separator === sep" @click="separator = sep"
      >
        {{ sep || t('tools.mac-address-generator.none') }}
      </c-button>
    </div>
    <c-card v-if="output">
      <pre m-0 max-h-80 overflow-auto data-test-id="addresses">{{ output }}</pre>
    </c-card>
    <div flex flex-wrap justify-center gap-2>
      <c-button data-test-id="refresh" :disabled="!output" :aria-disabled="!output" @click="refresh">
        {{ t('common.refresh') }}
      </c-button>
      <c-button data-test-id="copy" :disabled="!output" :aria-disabled="!output" @click="copy()">
        {{ t('common.copy') }}
      </c-button>
    </div>
  </div>
</template>
