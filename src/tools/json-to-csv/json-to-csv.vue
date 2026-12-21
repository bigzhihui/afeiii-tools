<script setup lang="ts">
import { convertArrayToCsv, parseRows } from './json-to-csv.service';
import type { UseValidationRule } from '@/composable/validation';
import { withDefaultOnError } from '@/utils/defaults';

const { t } = useI18n();

// The validator and the CSV output consume the same input on each keystroke.
let lastInput: string | undefined;
let rows: ReturnType<typeof parseRows> | undefined;
function readRows(value: string) {
  if (lastInput !== value) {
    lastInput = value;
    rows = withDefaultOnError(() => parseRows(value), undefined);
  }
  return rows;
}

function transformer(value: string) {
  const array = readRows(value);
  return array ? convertArrayToCsv({ array }) : '';
}

const rules = computed<UseValidationRule<string>[]>(() => [
  {
    validator: (v: string) => v === '' || readRows(v) !== undefined,
    message: t('tools.json-to-csv.invalidJson'),
  },
  {
    validator: (v: string) => readRows(v) !== null,
    message: t('tools.json-to-csv.invalidRows'),
  },
]);
</script>

<template>
  <format-transformer
    :input-label="$t('tools.json-to-csv.inputLabel')"
    :input-placeholder="$t('tools.json-to-csv.inputPlaceholder')"
    :output-label="$t('tools.json-to-csv.outputLabel')"
    :input-validation-rules="rules"
    :transformer="transformer"
  />
</template>
