<script setup lang="ts">
import { useThemeVars } from 'naive-ui';
import MemoEn from './git-memo.content.md';
import MemoZh from './git-memo.content.zh.md';
import InputCopyable from '@/components/InputCopyable.vue';

const themeVars = useThemeVars();
const { locale, t } = useI18n();
const commands = {
  staged: 'git diff --cached -- README.md',
  working: 'git diff -- README.md',
  status: 'git status --short',
  history: 'git log -5 --oneline -- README.md',
};
const selected = ref<keyof typeof commands>('staged');
</script>

<template>
  <div min-w-0 w-full>
    <div flex flex-col gap-3>
      <div flex flex-wrap gap-2>
        <c-button
          v-for="(_, key) in commands" :key="key" :data-test-id="key"
          :aria-pressed="selected === key" :type="selected === key ? 'primary' : 'default'" @click="selected = key"
        >
          {{ t(`tools.git-memo.modes.${key}`) }}
        </c-button>
      </div>
      <InputCopyable :value="commands[selected]" :label="t('tools.git-memo.output')" test-id="output" readonly />
      <div role="status">
        {{ t(`tools.git-memo.notes.${selected}`) }}
      </div>
    </div>
    <MemoZh v-if="locale === 'zh'" />
    <MemoEn v-else />
  </div>
</template>

<style lang="less" scoped>
::v-deep(h2) {
  overflow-wrap: anywhere;
}
::v-deep(pre) {
  font-variant-ligatures: none;
  margin: 0;
  padding: 15px 22px;
  background-color: v-bind('themeVars.cardColor');
  border-radius: 4px;
  overflow: auto;
}
</style>
