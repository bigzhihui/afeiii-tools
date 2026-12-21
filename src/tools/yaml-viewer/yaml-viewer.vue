<script setup lang="ts">
import { useStorage } from '@vueuse/core';
import { formatYaml } from './yaml-models';
import { withDefaultOnError } from '@/utils/defaults';
import { useValidation } from '@/composable/validation';

const { t } = useI18n();

const rawYaml = useStorage('yaml-prettify:raw-yaml', '');
const indentSize = useStorage('yaml-prettify:indent-size', 2);
const sortKeys = useStorage('yaml-prettify:sort-keys', false);

const formatted = computed(() => withDefaultOnError(() => formatYaml(rawYaml.value, {
  indentSize: indentSize.value ?? 2,
  sortKeys: sortKeys.value,
}), undefined));

const rules = computed(() => [{
  validator: () => formatted.value !== undefined,
  message: t(sortKeys.value ? 'tools.yaml-prettify.invalidSortedYaml' : 'tools.yaml-prettify.invalidYaml'),
}]);
const validation = useValidation({ source: rawYaml, rules, watch: [rules, formatted] });
</script>

<template>
  <div flex flex-wrap items-center justify-center gap-x-5 gap-y-2>
    <n-form-item :label="t('tools.yaml-prettify.sortKeys')" label-placement="left" :show-feedback="false">
      <n-switch v-model:value="sortKeys" :aria-label="t('tools.yaml-prettify.sortKeys')" />
    </n-form-item>
    <n-form-item :label="t('tools.yaml-prettify.indentSize')" label-placement="left" :show-feedback="false">
      <n-input-number v-model:value="indentSize" :min="1" :max="10" :precision="0" :placeholder="t('tools.yaml-prettify.indentSize')" w-100px>
        <template #add-icon>
          <icon-mdi-plus role="img" :aria-label="t('common.increase')" />
        </template>
        <template #minus-icon>
          <icon-mdi-minus role="img" :aria-label="t('common.decrease')" />
        </template>
      </n-input-number>
    </n-form-item>
  </div>

  <c-input-text
    v-model:value="rawYaml"
    :label="t('tools.yaml-prettify.rawYaml')"
    :placeholder="t('tools.yaml-prettify.rawYamlPlaceholder')"
    :validation="validation"
    rows="20"
    multiline
    raw-text
    monospace
    autosize
    test-id="input"
  />
  <div class="yaml-result" overflow-auto>
    <div mb-5px>
      {{ t('tools.yaml-prettify.prettifiedYaml') }}
    </div>
    <textarea-copyable :value="formatted ?? ''" language="yaml" />
  </div>
</template>

<style scoped>
.yaml-result :deep(.n-scrollbar) {
  max-width: calc(100% - 34px);
}
</style>
