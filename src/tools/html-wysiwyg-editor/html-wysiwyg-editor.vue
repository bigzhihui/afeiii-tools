<script setup lang="ts">
import { format } from 'prettier';
import htmlParser from 'prettier/plugins/html';
import { useStorage } from '@vueuse/core';
import Editor from './editor/editor.vue';
import TextareaCopyable from '@/components/TextareaCopyable.vue';

const { t } = useI18n();
const html = useStorage('html-wysiwyg-editor--html', '');
const formattedHtml = ref('');
watch(html, async (source, _, onCleanup) => {
  let active = true;
  onCleanup(() => {
    active = false;
  });
  formattedHtml.value = source;
  if (source) {
    const output = await format(source, { parser: 'html', plugins: [htmlParser] }).catch(() => source);
    if (active) {
      formattedHtml.value = output;
    }
  }
}, { immediate: true });
</script>

<template>
  <div min-w-0 w-full>
    <div mb-2 flex flex-wrap items-center justify-between gap-2>
      <span>{{ t('tools.html-wysiwyg-editor.note') }}</span>
      <c-button data-test-id="clear" @click="html = ''">
        {{ t('common.clear') }}
      </c-button>
    </div>
    <Editor v-model:html="html" />
    <div mb-2 mt-4>
      {{ t('tools.html-wysiwyg-editor.source') }}
    </div>
    <div v-if="formattedHtml" class="source">
      <TextareaCopyable :value="formattedHtml" language="html" />
    </div>
    <p v-else>
      {{ t('tools.html-wysiwyg-editor.empty') }}
    </p>
  </div>
</template>

<style scoped>
.source :deep(.n-scrollbar) {
  margin-top: 34px;
}
</style>
