<script setup lang="ts">
import { isNotThrowing } from '@/utils/boolean';
import { parseJson, stringifyJson } from '@/utils/json-integers';
import type { UseValidationRule } from '@/composable/validation';
import { withDefaultOnError } from '@/utils/defaults';

const { t } = useI18n();

const defaultValue = '{\n\t"hello": [\n\t\t"world"\n\t]\n}';
const transformer = (value: string) => withDefaultOnError(() => stringifyJson(parseJson(value)), '');

const rules = computed<UseValidationRule<string>[]>(() => [
  {
    validator: (v: string) => v === '' || isNotThrowing(() => parseJson(v)),
    message: t('tools.json-minify.invalidJson'),
  },
]);
</script>

<template>
  <format-transformer
    :input-label="$t('tools.json-minify.inputLabel')"
    :input-default="defaultValue"
    :input-placeholder="$t('tools.json-minify.inputPlaceholder')"
    :output-label="$t('tools.json-minify.outputLabel')"
    output-language="json"
    :input-validation-rules="rules"
    :transformer="transformer"
  />
</template>
