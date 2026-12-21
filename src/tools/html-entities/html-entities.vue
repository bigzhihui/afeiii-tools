<script setup lang="ts">
import { decodeHTMLStrict } from 'entities';
import { escape } from 'lodash';
import { useI18n } from 'vue-i18n';

import { useCopy } from '@/composable/copy';

const { t } = useI18n();

const escapeInput = ref('');
const escapeOutput = computed(() => escape(escapeInput.value));
const { copy: copyEscaped } = useCopy({ source: escapeOutput, text: () => t('tools.html-entities.copied') });

const unescapeInput = ref('');
const unescapeOutput = computed(() => decodeHTMLStrict(unescapeInput.value));
const { copy: copyUnescaped } = useCopy({ source: unescapeOutput, text: () => t('tools.html-entities.copied') });
</script>

<template>
  <c-card :title="t('tools.html-entities.escapeCardTitle')">
    <c-input-text
      v-model:value="escapeInput"
      :label="t('tools.html-entities.yourString')"
      test-id="escapeInput"
      multiline
      :placeholder="t('tools.html-entities.stringToEscapePlaceholder')"
      rows="3"
      autosize
      raw-text
      mb-4
    />

    <c-input-text
      :label="t('tools.html-entities.yourStringEscaped')"
      multiline
      readonly
      :placeholder="t('tools.html-entities.stringEscapedPlaceholder')"
      :value="escapeOutput"
      test-id="escapeOutput"
      raw-text
      rows="3"
      autosize
      mb-4
    />

    <div flex justify-center>
      <c-button :disabled="!escapeOutput" :aria-disabled="!escapeOutput" @click="copyEscaped()">
        {{ t('common.copy') }}
      </c-button>
    </div>
  </c-card>
  <c-card :title="t('tools.html-entities.unescapeCardTitle')">
    <c-input-text
      v-model:value="unescapeInput"
      :label="t('tools.html-entities.yourEscapedString')"
      test-id="unescapeInput"
      multiline
      :placeholder="t('tools.html-entities.stringToUnescapePlaceholder')"
      rows="3"
      autosize
      raw-text
      mb-4
    />

    <c-input-text
      :label="t('tools.html-entities.yourStringUnescaped')"
      :value="unescapeOutput"
      test-id="unescapeOutput"
      raw-text
      multiline
      readonly
      :placeholder="t('tools.html-entities.stringUnescapedPlaceholder')"
      rows="3"
      autosize
      mb-4
    />

    <div flex justify-center>
      <c-button :disabled="!unescapeOutput" :aria-disabled="!unescapeOutput" @click="copyUnescaped()">
        {{ t('common.copy') }}
      </c-button>
    </div>
  </c-card>
</template>
