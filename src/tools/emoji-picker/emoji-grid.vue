<script setup lang="ts">
import type { EmojiInfo } from './emoji.types';

const props = withDefaults(defineProps<{ emojiInfos?: EmojiInfo[] }>(), { emojiInfos: () => [] });
const { emojiInfos } = toRefs(props);
</script>

<template>
  <div grid grid-cols-1 gap-2 lg:grid-cols-3 sm:grid-cols-2>
    <emoji-card v-for="emojiInfo in emojiInfos" :key="emojiInfo.name" :emoji-info="emojiInfo" />
  </div>
</template>
