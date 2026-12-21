<script setup lang="ts">
import { formatXml } from './xml-formatter.service';
import examples from '@/tool-examples.json';

const { t } = useI18n();
const indentSize = useStorage('xml-formatter:indent-size', 2);
const collapseContent = useStorage('xml-formatter:collapse-content', true);

function transformer(value: string) {
  return formatXml(value, {
    indentation: ' '.repeat(indentSize.value ?? 2),
    collapseContent: collapseContent.value,
    lineSeparator: '\n',
  });
}
</script>

<template>
  <div flex flex-wrap items-center justify-center gap-x-5 gap-y-2>
    <n-form-item :label="t('tools.xml-formatter.collapseContent')" label-placement="left" :show-feedback="false">
      <n-switch v-model:value="collapseContent" :aria-label="t('tools.xml-formatter.collapseContent')" />
    </n-form-item>
    <n-form-item :label="t('tools.xml-formatter.indentSize')" label-placement="left" :show-feedback="false">
      <n-input-number v-model:value="indentSize" :min="0" :max="10" :precision="0" :placeholder="t('tools.xml-formatter.indentSize')" w-100px>
        <template #add-icon>
          <icon-mdi-plus role="img" :aria-label="t('common.increase')" />
        </template>
        <template #minus-icon>
          <icon-mdi-minus role="img" :aria-label="t('common.decrease')" />
        </template>
      </n-input-number>
    </n-form-item>
  </div>

  <format-transformer
    :input-label="t('tools.xml-formatter.inputLabel')"
    :input-placeholder="t('tools.xml-formatter.inputPlaceholder')"
    :input-error="t('tools.xml-formatter.invalidXml')"
    :output-label="t('tools.xml-formatter.outputLabel')"
    output-language="xml"
    :transformer="transformer"
    :input-default="examples['xml-formatter'][0]"
  />
</template>
