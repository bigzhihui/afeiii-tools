<script setup lang="ts">
import type { Ref } from 'vue';
import { useI18n } from 'vue-i18n';

import DiffsViewer from './diff-viewer/diff-viewer.vue';
import { withDefaultOnError } from '@/utils/defaults';
import { parseJson } from '@/utils/json-integers';

const { t } = useI18n();

const rawLeftJson = ref('');
const rawRightJson = ref('');

const leftJson = computed(() => withDefaultOnError(() => parseJson(rawLeftJson.value), undefined));
const rightJson = computed(() => withDefaultOnError(() => parseJson(rawRightJson.value), undefined));

function validationRules(parsed: Readonly<Ref<unknown>>) {
  return computed(() => [{
    validator: (value: string) => value === '' || parsed.value !== undefined,
    message: t('tools.json-diff.invalidJson'),
  }]);
}

const leftRules = validationRules(leftJson);
const rightRules = validationRules(rightJson);
</script>

<template>
  <c-input-text
    v-model:value="rawLeftJson"
    :validation-rules="leftRules"
    :label="t('tools.json-diff.firstJson')"
    :placeholder="t('tools.json-diff.firstJsonPlaceholder')"
    rows="20"
    multiline
    test-id="leftJson"
    raw-text
    monospace
  />

  <c-input-text
    v-model:value="rawRightJson"
    :validation-rules="rightRules"
    :label="t('tools.json-diff.secondJson')"
    :placeholder="t('tools.json-diff.secondJsonPlaceholder')"
    rows="20"
    multiline
    test-id="rightJson"
    raw-text
    monospace
  />

  <DiffsViewer :left-json="leftJson" :right-json="rightJson" />
</template>
