<script setup lang="ts">
import { useThemeVars } from 'naive-ui';
import MemoEn from './regex-memo.content.md';
import MemoZh from './regex-memo.content.zh.md';
import InputCopyable from '@/components/InputCopyable.vue';

const themeVars = useThemeVars();
const { locale, t } = useI18n();
const patterns = {
  invoice: /INV-\d{4}\b/g,
  digits: /\d+/g,
  id: /\b[A-Z]+-\d+\b/g,
};
const selected = ref<keyof typeof patterns>('invoice');
const sample = ref('INV-0042, INV-7, INV-12345, INV-1088');
const matches = computed(() => sample.value.match(patterns[selected.value]) ?? []);
</script>

<template>
  <div min-w-0 w-full>
    <div flex flex-col gap-3>
      <div flex flex-wrap gap-2>
        <c-button
          v-for="(_, key) in patterns" :key="key" :data-test-id="key"
          :aria-pressed="selected === key" :type="selected === key ? 'primary' : 'default'" @click="selected = key"
        >
          {{ t(`tools.regex-memo.modes.${key}`) }}
        </c-button>
      </div>
      <InputCopyable :value="patterns[selected].source" :label="t('tools.regex-memo.output')" test-id="output" readonly />
      <c-input-text v-model:value="sample" raw-text clearable test-id="sample" :label="t('tools.regex-memo.sample')" />
      <div role="status" data-test-id="matches" break-all>
        {{ t('tools.regex-memo.matches') }} ({{ matches.length }}) {{ matches.join(', ') || t('tools.regex-memo.empty') }}
      </div>
    </div>
    <MemoZh v-if="locale === 'zh'" />
    <MemoEn v-else />
  </div>
</template>

<style lang="less" scoped>
::v-deep(pre) {
  margin: 0;
  padding: 15px 22px;
  background-color: v-bind('themeVars.cardColor');
  border-radius: 4px;
  overflow: auto;
}
::v-deep(table) {
  border-collapse: collapse;
  display: block;
  overflow-x: auto;
  max-width: 100%;
}
::v-deep(table), ::v-deep(td), ::v-deep(th) {
  border: 1px solid v-bind('themeVars.textColor1');
  padding: 5px;
}
::v-deep(td:first-child code) {
  white-space: nowrap;
}
::v-deep(a) {
  color: v-bind('themeVars.textColor1');
}
</style>
