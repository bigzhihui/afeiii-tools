<script setup lang="ts">
import { useRouteQuery } from '@vueuse/router';
import { createToken } from './token-generator.service';
import GenerationCount from '@/components/GenerationCount.vue';
import { useCopy } from '@/composable/copy';
import { generationCount } from '@/utils/generation-count';

const { t } = useI18n();
const rawLength = useRouteQuery<string>('length', '64');
const length = computed({
  get: () => String(rawLength.value),
  set: (value: string) => { rawLength.value = value; },
});
const size = computed(() => generationCount(length.value, 512));

function useFlag(key: string, initial: boolean) {
  const query = useRouteQuery(key, String(initial));
  return computed({
    get: () => String(query.value).toLowerCase() === 'true',
    set: (value: boolean) => { query.value = String(value); },
  });
}

const groups = reactive({
  uppercase: useFlag('uppercase', true),
  lowercase: useFlag('lowercase', true),
  numbers: useFlag('numbers', true),
  symbols: useFlag('symbols', false),
});
const token = ref('');
function refresh() {
  token.value = createToken({
    length: size.value,
    withUppercase: groups.uppercase,
    withLowercase: groups.lowercase,
    withNumbers: groups.numbers,
    withSymbols: groups.symbols,
  });
}
watch([size, groups], refresh, { immediate: true });
const { copy } = useCopy({ source: token, text: () => t('common.copied') });
</script>

<template>
  <c-card>
    <div grid mb-4 gap-3 sm:grid-cols-2>
      <div v-for="(_, key) in groups" :key="key" flex items-center justify-between gap-2>
        <span>{{ t(`tools.token-generator.${key}`) }}</span>
        <n-switch v-model:value="groups[key]" :aria-label="t(`tools.token-generator.${key}`)" />
      </div>
    </div>
    <GenerationCount v-model:value="length" :max="512" :label="t('tools.token-generator.length')" />
    <n-slider
      my-3 :value="size || 1" :step="1" :min="1" :max="512"
      :aria-label="t('tools.token-generator.length')" @update:value="(n: number) => length = String(n)"
    />
    <div v-if="!token" role="status">
      {{ size ? t('tools.token-generator.empty') : t('tools.token-generator.invalidLength') }}
    </div>
    <c-input-text
      :value="token" multiline readonly raw-text monospace rows="2" autosize placeholder=""
      :label="t('tools.token-generator.output')" data-test-id="token-input"
    />
    <div mt-4 flex justify-center gap-3>
      <c-button :disabled="!token" :aria-disabled="!token" @click="copy()">
        {{ t('common.copy') }}
      </c-button>
      <c-button data-test-id="refresh-button" :disabled="!token" :aria-disabled="!token" @click="refresh">
        {{ t('common.refresh') }}
      </c-button>
    </div>
  </c-card>
</template>
