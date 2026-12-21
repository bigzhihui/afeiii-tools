<script setup lang="ts">
import { decodeValue, encodeValue } from './url-encoder.service';
import examples from '@/tool-examples.json';
import { useCopy } from '@/composable/copy';
import { useValidation } from '@/composable/validation';
import { withDefaultOnError } from '@/utils/defaults';

const { t, locale } = useI18n();
const formMode = ref(false);

const encodeInput = ref(examples['url-encoder'][0]);
const encodeOutput = computed(() => withDefaultOnError(() => encodeValue(encodeInput.value, formMode.value), ''));

const encodedValidation = useValidation<string>({
  source: encodeInput,
  watch: [formMode, locale],
  rules: computed(() => [
    {
      validator: (value: string) => !value || !!encodeOutput.value,
      message: t('tools.url-encoder.encodeError'),
    },
  ]),
});

const { copy: copyEncoded } = useCopy({ source: encodeOutput, text: t('tools.url-encoder.copiedEncoded') });

const decodeInput = ref(encodeOutput.value);
const decodeOutput = computed(() => withDefaultOnError(() => decodeValue(decodeInput.value, formMode.value), ''));

const decodeValidation = useValidation<string>({
  source: decodeInput,
  watch: [formMode, locale],
  rules: computed(() => [
    {
      validator: (value: string) => !value || !!decodeOutput.value,
      message: t('tools.url-encoder.parseError'),
    },
  ]),
});

const { copy: copyDecoded } = useCopy({ source: decodeOutput, text: t('tools.url-encoder.copiedDecoded') });
</script>

<template>
  <div class="url-mode">
    <n-checkbox v-model:checked="formMode">
      {{ t('tools.url-encoder.formMode') }}
    </n-checkbox>
  </div>
  <c-card :title="t('common.encode')">
    <c-input-text
      v-model:value="encodeInput"
      :label="t('tools.url-encoder.yourString')"
      :validation="encodedValidation"
      raw-text
      multiline
      autosize
      :placeholder="t('tools.url-encoder.stringToEncodePlaceholder')"
      rows="2"
      mb-3
    />

    <c-input-text
      :label="t('tools.url-encoder.stringEncoded')"
      :value="encodeOutput"
      raw-text
      multiline
      autosize
      readonly
      :placeholder="t('tools.url-encoder.stringEncodedPlaceholder')"
      rows="2"
      mb-3
    />

    <div flex justify-center>
      <c-button :disabled="!encodeOutput" @click="copyEncoded(undefined, { notificationMessage: t('tools.url-encoder.copiedEncoded') })">
        {{ t('common.copy') }}
      </c-button>
    </div>
  </c-card>
  <c-card :title="t('common.decode')">
    <c-input-text
      v-model:value="decodeInput"
      :label="t('tools.url-encoder.encodedString')"
      :validation="decodeValidation"
      raw-text
      multiline
      autosize
      :placeholder="t('tools.url-encoder.stringToDecodePlaceholder')"
      rows="2"
      mb-3
    />

    <c-input-text
      :label="t('tools.url-encoder.stringDecoded')"
      :value="decodeOutput"
      raw-text
      multiline
      autosize
      readonly
      :placeholder="t('tools.url-encoder.stringDecodedPlaceholder')"
      rows="2"
      mb-3
    />

    <div flex justify-center>
      <c-button :disabled="!decodeOutput" @click="copyDecoded(undefined, { notificationMessage: t('tools.url-encoder.copiedDecoded') })">
        {{ t('common.copy') }}
      </c-button>
    </div>
  </c-card>
</template>

<style scoped>
.url-mode { flex: 0 0 100%; text-align: center; }
</style>
