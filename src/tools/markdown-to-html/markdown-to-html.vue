<script setup lang="ts">
import { renderForPrint, renderMarkdown } from './markdown-to-html.service';
import TextareaCopyable from '@/components/TextareaCopyable.vue';

const { t } = useI18n();
const inputMarkdown = ref('');
const outputHtml = computed(() => renderMarkdown(inputMarkdown.value));
const printFailed = ref(false);
watch(inputMarkdown, () => {
  printFailed.value = false;
});

function printHtml() {
  if (!outputHtml.value) {
    return;
  }

  printFailed.value = false;
  const popup = window.open();
  if (!popup) {
    printFailed.value = true;
    return;
  }

  try {
    popup.opener = null;
    popup.document.title = t('tools.markdown-to-html.title');
    popup.document.body.style.overflowWrap = 'anywhere';
    popup.document.body.innerHTML = renderForPrint(inputMarkdown.value);
    popup.print();
  }
  catch {
    popup.close();
    printFailed.value = true;
  }
}
</script>

<template>
  <div>
    <c-input-text
      v-model:value="inputMarkdown"
      multiline
      raw-text
      :placeholder="$t('tools.markdown-to-html.inputPlaceholder')"
      rows="8"
      autofocus
      :label="$t('tools.markdown-to-html.inputLabel')"
    />

    <n-divider />

    <n-form-item :label="$t('tools.markdown-to-html.outputLabel')">
      <TextareaCopyable :value="outputHtml" class="html-result" language="html" />
    </n-form-item>

    <n-alert v-if="printFailed" type="warning" mb-3>
      {{ $t('tools.markdown-to-html.printFailed') }}
    </n-alert>
    <div flex justify-center>
      <n-button :disabled="!outputHtml" @click="printHtml">
        {{ $t('tools.markdown-to-html.printPdf') }}
      </n-button>
    </div>
  </div>
</template>

<style scoped>
.html-result :deep(.n-scrollbar) {
  max-width: calc(100% - 38px);
}
</style>
