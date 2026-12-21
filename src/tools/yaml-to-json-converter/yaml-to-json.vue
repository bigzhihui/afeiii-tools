<script setup lang="ts">
import type { UseValidationRule } from '@/composable/validation';
import { createConversion, yamlToJson } from '@/utils/yaml-conversion';

const { t } = useI18n();
const convert = createConversion(yamlToJson);
const transformer = (value: string) => convert(value) ?? '';

const rules = computed<UseValidationRule<string>[]>(() => [
  {
    validator: (value: string) => convert(value) !== undefined,
    message: t('tools.yaml-to-json-converter.invalidYaml'),
  },
]);
</script>

<template>
  <format-transformer
    :input-label="$t('tools.yaml-to-json-converter.inputLabel')"
    :input-placeholder="$t('tools.yaml-to-json-converter.inputPlaceholder')"
    :output-label="$t('tools.yaml-to-json-converter.outputLabel')"
    output-language="json"
    :input-validation-rules="rules"
    :transformer="transformer"
  />
</template>
