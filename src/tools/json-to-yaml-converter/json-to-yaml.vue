<script setup lang="ts">
import type { UseValidationRule } from '@/composable/validation';
import { createConversion, jsonToYaml } from '@/utils/yaml-conversion';

const { t } = useI18n();
const convert = createConversion(jsonToYaml);
const transformer = (value: string) => convert(value) ?? '';

const rules = computed<UseValidationRule<string>[]>(() => [
  {
    validator: (value: string) => convert(value) !== undefined,
    message: t('tools.json-to-yaml-converter.invalidJson'),
  },
]);
</script>

<template>
  <format-transformer
    :input-label="$t('tools.json-to-yaml-converter.inputLabel')"
    :input-placeholder="$t('tools.json-to-yaml-converter.inputPlaceholder')"
    :output-label="$t('tools.json-to-yaml-converter.outputLabel')"
    output-language="yaml"
    :input-validation-rules="rules"
    :transformer="transformer"
  />
</template>
