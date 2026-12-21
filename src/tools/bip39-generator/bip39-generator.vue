<script setup lang="ts">
import {
  chineseSimplifiedWordList,
  chineseTraditionalWordList,
  czechWordList,
  englishWordList,
  frenchWordList,
  italianWordList,
  japaneseWordList,
  koreanWordList,
  portugueseWordList,
  spanishWordList,
} from '@it-tools/bip39';
import { useI18n } from 'vue-i18n';

import { decodeMnemonic, encodeMnemonic, sizes } from './bip39-generator.service';
import { useCopy } from '@/composable/copy';

const { t } = useI18n();

const wordLists = {
  english: englishWordList,
  chineseSimplified: chineseSimplifiedWordList,
  chineseTraditional: chineseTraditionalWordList,
  czech: czechWordList,
  french: frenchWordList,
  italian: italianWordList,
  japanese: japaneseWordList,
  korean: koreanWordList,
  portuguese: portugueseWordList,
  spanish: spanishWordList,
};

const language = ref<keyof typeof wordLists>('english');
const size = ref(128);
const entropy = ref('');
const mnemonic = ref('');
const source = ref<'hex' | 'words'>('hex');
const { copy } = useCopy({ text: () => t('common.copied') });

function fromHex(value: string) {
  source.value = 'hex';
  entropy.value = value.trim();
  mnemonic.value = encodeMnemonic(entropy.value, wordLists[language.value]);
}

function fromWords(value: string) {
  source.value = 'words';
  mnemonic.value = value;
  entropy.value = decodeMnemonic(value, wordLists[language.value]);
}

watch(language, () => {
  if (entropy.value || source.value === 'hex') {
    fromHex(entropy.value);
  }
  else {
    fromWords(mnemonic.value);
  }
});

function randomExample() {
  const bytes = crypto.getRandomValues(new Uint8Array(size.value / 8));
  fromHex(Array.from(bytes, n => n.toString(16).padStart(2, '0')).join(''));
}

const valid = computed(() => !!entropy.value && !!mnemonic.value);
</script>

<template>
  <div min-w-0 w-full flex flex-col gap-3>
    <p>{{ t('tools.bip39-generator.warning') }}</p>
    <div flex flex-wrap items-end gap-3>
      <label>
        {{ t('tools.bip39-generator.language') }}
        <select v-model="language" data-test-id="language">
          <option v-for="key in Object.keys(wordLists)" :key="key" :value="key">{{ t(`tools.bip39-generator.languages.${key}`) }}</option>
        </select>
      </label>
      <label>
        {{ t('tools.bip39-generator.size') }}
        <select v-model.number="size" data-test-id="size">
          <option v-for="bits in sizes" :key="bits" :value="bits">{{ t('tools.bip39-generator.words', { count: bits * 3 / 32 }) }}</option>
        </select>
      </label>
      <c-button data-test-id="random" @click="randomExample">
        {{ t('tools.bip39-generator.random') }}
      </c-button>
    </div>
    <c-input-text
      :value="entropy" :label="t('tools.bip39-generator.entropySeed')" test-id="entropy"
      :placeholder="t('tools.bip39-generator.entropyPlaceholder')" raw-text monospace clearable @update:value="fromHex"
    />
    <c-input-text
      :value="mnemonic" :label="t('tools.bip39-generator.mnemonic')" test-id="words"
      :placeholder="t('tools.bip39-generator.mnemonicPlaceholder')" raw-text multiline rows="4" autosize @update:value="fromWords"
    />
    <c-alert v-if="!valid && (entropy || mnemonic)" role="alert">
      {{ source === 'hex' ? t('tools.bip39-generator.entropyError') : t('tools.bip39-generator.invalidMnemonic') }}
    </c-alert>
    <div flex flex-wrap justify-center gap-2>
      <template v-if="valid">
        <c-button data-test-id="copy-hex" @click="copy(entropy)">
          {{ t('tools.bip39-generator.copyEntropy') }}
        </c-button>
        <c-button data-test-id="copy-words" @click="copy(encodeMnemonic(entropy, wordLists[language]))">
          {{ t('tools.bip39-generator.copyWords') }}
        </c-button>
      </template>
      <c-button data-test-id="clear" @click="fromHex('')">
        {{ t('common.clear') }}
      </c-button>
    </div>
  </div>
</template>

<style scoped>
select {
  display: block;
  margin-top: 4px;
  background: transparent;
  color: inherit;
  padding: 8px;
  border: 1px solid #8888;
  border-radius: 6px;
}
option { color: CanvasText; background: Canvas; }
</style>
