<script setup lang="ts">
import { binaryToText, textToBinary } from './text-to-binary.models';
import { useCopy } from '@/composable/copy';
import { useValidation } from '@/composable/validation';
import { withDefaultOnError } from '@/utils/defaults';

const { t } = useI18n();

const inputText = ref('');
const binaryFromText = computed(() => textToBinary(inputText.value));
const { copy: copyBinary } = useCopy({ source: binaryFromText, text: () => t('common.copied') });

const inputBinary = ref('');
const decoded = computed(() => withDefaultOnError(() => binaryToText(inputBinary.value), undefined));
const textFromBinary = computed(() => decoded.value ?? '');
const rules = computed(() => [{
  validator: () => decoded.value !== undefined,
  message: t('tools.text-to-binary.binaryValidationMessage'),
}]);
const validation = useValidation({ source: inputBinary, rules, watch: [rules] });
const { copy: copyText } = useCopy({ source: textFromBinary, text: () => t('common.copied') });
</script>

<template>
  <c-card :title="$t('tools.text-to-binary.textToBinaryTitle')">
    <c-input-text
      v-model:value="inputText"
      multiline
      :placeholder="$t('tools.text-to-binary.textToBinaryInputPlaceholder')"
      :label="$t('tools.text-to-binary.textToBinaryInputLabel')"
      autosize
      autofocus
      raw-text
      test-id="text-to-binary-input"
    />
    <c-input-text
      :value="binaryFromText"
      :label="$t('tools.text-to-binary.textToBinaryOutputLabel')"
      multiline
      raw-text
      readonly
      mt-2
      :placeholder="$t('tools.text-to-binary.textToBinaryOutputPlaceholder')"
      test-id="text-to-binary-output"
    />
    <div mt-2 flex justify-center>
      <c-button :disabled="!binaryFromText" :aria-disabled="!binaryFromText" @click="copyBinary()">
        {{ $t('tools.text-to-binary.copyBinary') }}
      </c-button>
    </div>
  </c-card>

  <c-card :title="$t('tools.text-to-binary.binaryToTextTitle')">
    <c-input-text
      v-model:value="inputBinary"
      multiline
      :placeholder="$t('tools.text-to-binary.binaryToTextInputPlaceholder')"
      :label="$t('tools.text-to-binary.binaryToTextInputLabel')"
      autosize
      raw-text
      :validation="validation"
      test-id="binary-to-text-input"
    />
    <c-input-text
      :value="textFromBinary"
      :label="$t('tools.text-to-binary.binaryToTextOutputLabel')"
      multiline
      raw-text
      readonly
      mt-2
      :placeholder="$t('tools.text-to-binary.binaryToTextOutputPlaceholder')"
      test-id="binary-to-text-output"
    />
    <div mt-2 flex justify-center>
      <c-button :disabled="!textFromBinary" :aria-disabled="!textFromBinary" @click="copyText()">
        {{ $t('tools.text-to-binary.copyText') }}
      </c-button>
    </div>
  </c-card>
</template>
