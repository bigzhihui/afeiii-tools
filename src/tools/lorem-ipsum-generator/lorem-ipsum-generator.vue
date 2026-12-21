<script setup lang="ts">
import { formatParagraphs, generateLoremIpsum } from './lorem-ipsum-generator.service';
import GenerationCount from '@/components/GenerationCount.vue';
import { useCopy } from '@/composable/copy';
import { generationCount } from '@/utils/generation-count';

const { t } = useI18n();
const form = reactive({ paragraphs: '1', minSentences: '3', maxSentences: '8', minWords: '8', maxWords: '15', opening: true });
const ranges = ['minSentences', 'maxSentences', 'minWords', 'maxWords'] as const;
const asHTML = ref(false);
const text = ref('');

function refresh() {
  const [a, b, c, d] = ranges.map(key => generationCount(form[key], 50));
  text.value = generateLoremIpsum({
    paragraphCount: generationCount(form.paragraphs, 20),
    sentencePerParagraph: [a, b],
    wordCount: [c, d],
    startWithLoremIpsum: form.opening,
  });
}

watch(form, refresh, { immediate: true });
const output = computed(() => formatParagraphs(text.value, asHTML.value));
const { copy } = useCopy({ source: output, text: () => t('common.copied') });
</script>

<template>
  <c-card>
    <GenerationCount v-model:value="form.paragraphs" :max="20" :label="t('tools.lorem-ipsum-generator.paragraphs')" />
    <div grid grid-cols-2 my-3 gap-3>
      <GenerationCount
        v-for="key in ranges" :key="key" v-model:value="form[key]" :max="50"
        :label="t(`tools.lorem-ipsum-generator.${key}`)"
      />
    </div>
    <div mb-3 flex flex-wrap gap-3>
      <n-checkbox v-model:checked="form.opening">
        {{ t('tools.lorem-ipsum-generator.startWithLoremIpsum') }}
      </n-checkbox>
      <n-checkbox v-model:checked="asHTML">
        {{ t('tools.lorem-ipsum-generator.asHTML') }}
      </n-checkbox>
    </div>
    <p v-if="!text" role="status">
      {{ t('tools.lorem-ipsum-generator.invalid') }}
    </p>
    <c-input-text
      :value="output" :label="t('tools.lorem-ipsum-generator.output')" raw-text placeholder="—"
      multiline readonly rows="7" :monospace="asHTML"
    />
    <div mt-4 flex flex-wrap justify-center gap-2>
      <c-button data-test-id="copy" :disabled="!output" :aria-disabled="!output" @click="copy()">
        {{ t('common.copy') }}
      </c-button>
      <c-button data-test-id="refresh" :disabled="!output" :aria-disabled="!output" @click="refresh">
        {{ t('common.refresh') }}
      </c-button>
    </div>
  </c-card>
</template>
