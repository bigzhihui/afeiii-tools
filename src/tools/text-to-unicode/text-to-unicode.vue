<script setup lang="ts">
import { convertTextToUnicode, convertUnicodeToText } from './text-to-unicode.service';
import { useCopy } from '@/composable/copy';
import { useValidation } from '@/composable/validation';
import { withDefaultOnError } from '@/utils/defaults';

const { t } = useI18n();

const inputText = ref('');
const unicodeFromText = computed(() => convertTextToUnicode(inputText.value));
const { copy: copyUnicode } = useCopy({ source: unicodeFromText, text: () => t('common.copied') });

const inputUnicode = ref('');
const decoded = computed(() => withDefaultOnError(() => convertUnicodeToText(inputUnicode.value), undefined));
const textFromUnicode = computed(() => decoded.value ?? '');
const rules = computed(() => [{
  validator: () => decoded.value !== undefined,
  message: t('tools.text-to-unicode.unicodeValidationMessage'),
}]);
const validation = useValidation({ source: inputUnicode, rules, watch: [rules] });
const { copy: copyText } = useCopy({ source: textFromUnicode, text: () => t('common.copied') });
</script>

<template>
  <c-card :title="$t('tools.text-to-unicode.textToUnicodeTitle')">
    <c-input-text
      v-model:value="inputText"
      multiline
      :placeholder="$t('tools.text-to-unicode.textToUnicodeInputPlaceholder')"
      :label="$t('tools.text-to-unicode.textToUnicodeInputLabel')"
      autosize
      autofocus
      raw-text
      test-id="text-to-unicode-input"
    />
    <c-input-text
      :value="unicodeFromText"
      :label="$t('tools.text-to-unicode.textToUnicodeOutputLabel')"
      multiline
      raw-text
      readonly
      mt-2
      :placeholder="$t('tools.text-to-unicode.textToUnicodeOutputPlaceholder')"
      test-id="text-to-unicode-output"
    />
    <div mt-2 flex justify-center>
      <c-button :disabled="!unicodeFromText" :aria-disabled="!unicodeFromText" @click="copyUnicode()">
        {{ $t('tools.text-to-unicode.copyUnicode') }}
      </c-button>
    </div>
  </c-card>

  <c-card :title="$t('tools.text-to-unicode.unicodeToTextTitle')">
    <c-input-text
      v-model:value="inputUnicode"
      multiline
      :placeholder="$t('tools.text-to-unicode.unicodeToTextInputPlaceholder')"
      :label="$t('tools.text-to-unicode.unicodeToTextInputLabel')"
      autosize
      raw-text
      :validation="validation"
      test-id="unicode-to-text-input"
    />
    <c-input-text
      :value="textFromUnicode"
      :label="$t('tools.text-to-unicode.unicodeToTextOutputLabel')"
      multiline
      raw-text
      readonly
      mt-2
      :placeholder="$t('tools.text-to-unicode.unicodeToTextOutputPlaceholder')"
      test-id="unicode-to-text-output"
    />
    <div mt-2 flex justify-center>
      <c-button :disabled="!textFromUnicode" :aria-disabled="!textFromUnicode" @click="copyText()">
        {{ $t('tools.text-to-unicode.copyText') }}
      </c-button>
    </div>
  </c-card>
</template>
