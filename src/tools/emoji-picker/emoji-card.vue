<script setup lang="ts">
import type { EmojiInfo } from './emoji.types';
import { useCopy } from '@/composable/copy';

defineProps<{ emojiInfo: EmojiInfo }>();
const { t } = useI18n();
const { copy } = useCopy({ text: () => t('common.copied') });
</script>

<template>
  <c-card min-w-0 important:p-3>
    <button type="button" data-test-id="emoji" :aria-label="`${t('common.copy')} ${emojiInfo.title}`" @click="copy(emojiInfo.emoji)">
      <span text-2xl>{{ emojiInfo.emoji }}</span> {{ emojiInfo.title }}
    </button>
    <button v-if="emojiInfo.codePoints" type="button" data-test-id="points" @click="copy(emojiInfo.codePoints)">
      {{ emojiInfo.codePoints }}
    </button>
    <button type="button" data-test-id="unicode" @click="copy(emojiInfo.unicode)">
      {{ emojiInfo.unicode }}
    </button>
  </c-card>
</template>

<style scoped>
button {
  background: transparent;
  border: none;
  padding: 4px 0;
  color: inherit;
  text-align: left;
  display: block;
  width: 100%;
  overflow-wrap: anywhere;
  font: inherit;
  cursor: pointer;
}
button + button {
  font: 12px/1.5 monospace;
}
button:hover {
  text-decoration: underline;
}
</style>
