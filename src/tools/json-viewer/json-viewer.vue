<script setup lang="ts">
import { useStorage } from '@vueuse/core';
import { formatJson } from './json.models';
import { usageEvent } from '@/afeiii-usage';
import TextareaCopyable from '@/components/TextareaCopyable.vue';

const { t } = useI18n();

const inputElement = ref<HTMLElement>();

const rawJson = useStorage('json-prettify:raw-json', '{"hello": "world", "foo": "bar"}');
const indentSize = useStorage('json-prettify:indent-size', 3);
const sortKeys = useStorage('json-prettify:sort-keys', true);
const result = computed(() => {
  if (!rawJson.value.trim()) {
    return { text: '', error: '' };
  }
  try {
    return { text: formatJson({ rawJson, indentSize, sortKeys }), error: '' };
  }
  catch (error) {
    // JSON5 messages can quote the input. Display only the parser location.
    if (error instanceof SyntaxError && 'lineNumber' in error && 'columnNumber' in error) {
      return { text: '', error: t('tools.json-prettify.syntaxLocation', { line: error.lineNumber, column: error.columnNumber }) };
    }
    return { text: '', error: t('tools.json-prettify.invalidJson') };
  }
});

// The textarea's native change event commits an edit, unlike a reactive
// watcher which would count the demo, restored values and every keystroke.
function countFormatting() {
  if (rawJson.value.trim()) {
    usageEvent(result.value.text ? 'format_ok' : 'format_error', 'json-prettify');
  }
}
</script>

<template>
  <div style="flex: 0 0 100%">
    <div style="margin: 0 auto; max-width: 600px" flex justify-center gap-3>
      <n-form-item :label="t('tools.json-prettify.sortKeys')" label-placement="left" label-width="120">
        <n-switch v-model:value="sortKeys" :aria-label="t('tools.json-prettify.sortKeys')" />
      </n-form-item>
      <n-form-item :label="t('tools.json-prettify.indentSize')" label-placement="left" label-width="120" :show-feedback="false">
        <n-input-number v-model:value="indentSize" :placeholder="t('tools.json-prettify.indentSize')" min="0" max="10" style="width: 100px">
          <template #add-icon>
            <icon-mdi-plus role="img" :aria-label="t('common.increase')" />
          </template>
          <template #minus-icon>
            <icon-mdi-minus role="img" :aria-label="t('common.decrease')" />
          </template>
        </n-input-number>
      </n-form-item>
    </div>
  </div>

  <n-form-item
    :label="t('tools.json-prettify.rawJson')"
    :feedback="result.error"
    :validation-status="result.error ? 'error' : undefined"
  >
    <c-input-text
      ref="inputElement"
      v-model:value="rawJson"
      :placeholder="t('tools.json-prettify.rawJsonPlaceholder')"
      rows="20"
      multiline
      autocomplete="off"
      autocorrect="off"
      autocapitalize="off"
      spellcheck="false"
      monospace
      @change="countFormatting"
    />
  </n-form-item>
  <n-form-item :label="t('tools.json-prettify.prettifiedJson')">
    <TextareaCopyable :value="result.text" language="json" :follow-height-of="inputElement" />
  </n-form-item>
</template>

<style lang="less" scoped>
.result-card {
  position: relative;
  .copy-button {
    position: absolute;
    top: 10px;
    right: 10px;
  }
}
</style>
