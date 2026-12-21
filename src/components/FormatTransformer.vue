<script setup lang="ts">
import _ from 'lodash';
import { ConversionError } from '@/utils/conversion-error';
import { type UseValidationRule, useValidation } from '@/composable/validation';
import CInputText from '@/ui/c-input-text/c-input-text.vue';

const props = withDefaults(
  defineProps<{
    transformer?: (v: string) => string
    inputError?: string
    inputValidationRules?: UseValidationRule<string>[]
    inputLabel?: string
    inputPlaceholder?: string
    inputDefault?: string
    outputLabel?: string
    outputLanguage?: string
  }>(),
  {
    transformer: _.identity,
    inputError: undefined,
    inputValidationRules: () => [],
    inputLabel: undefined,
    inputDefault: '',
    inputPlaceholder: undefined,
    outputLabel: undefined,
    outputLanguage: '',
  },
);

const { t } = useI18n();

const { transformer, inputValidationRules, outputLanguage, inputDefault }
  = toRefs(props);

const computedInputLabel = computed(() => props.inputLabel ?? t('common.input'));
const computedInputPlaceholder = computed(() => props.inputPlaceholder ?? t('common.inputPlaceholder'));
const computedOutputLabel = computed(() => props.outputLabel ?? t('common.output'));

const inputElement = ref<typeof CInputText>();

const input = ref(inputDefault.value);
// Use the same conversion for the preview and its validation message.
const result = computed(() => {
  if (!props.inputError) {
    return { output: transformer.value(input.value) };
  }
  try {
    return { output: input.value.trim() ? transformer.value(input.value) : '' };
  }
  catch (error) {
    const message = error instanceof ConversionError
      ? t(`conversionErrors.${error.message}`, { field: error.field })
      : props.inputError;
    return { output: '', message };
  }
});

const rules = computed(() => props.inputError
  ? [{ validator: () => !result.value.message, message: result.value.message ?? '' }]
  : inputValidationRules.value);

const validation = useValidation({ source: input, rules });
</script>

<template>
  <CInputText
    ref="inputElement"
    v-model:value="input"
    :placeholder="computedInputPlaceholder"
    :label="computedInputLabel"
    rows="20"
    autosize
    raw-text
    multiline
    test-id="input"
    :validation="validation"
    monospace
  />

  <div class="format-output" overflow-auto>
    <div mb-5px>
      {{ computedOutputLabel }}
    </div>
    <textarea-copyable :value="result.output" :language="outputLanguage" :follow-height-of="inputElement?.inputWrapperRef" />
  </div>
</template>

<style scoped>
/* Keep long lines clear of the copy button even at the end of a horizontal scroll. */
.format-output :deep(.n-scrollbar) {
  max-width: calc(100% - 34px);
}
</style>
