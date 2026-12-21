<script setup lang="ts">
import { useCopy } from '@/composable/copy';
import { base64ToText, textToBase64 } from '@/utils/base64';
import { withDefaultOnError } from '@/utils/defaults';

const { t, locale } = useI18n();

const encodeUrlSafe = useStorage('base64-string-converter--encode-url-safe', false);
const decodeUrlSafe = useStorage('base64-string-converter--decode-url-safe', false);

const textInput = ref('');
const base64Output = computed(() => textToBase64(textInput.value, { makeUrlSafe: encodeUrlSafe.value }));
const { copy: copyTextBase64 } = useCopy({ source: base64Output, text: t('tools.base64-string-converter.copiedBase64') });

const base64Input = ref('');
const decoded = computed(() =>
  withDefaultOnError(() => base64ToText(base64Input.value.trim(), { makeUrlSafe: decodeUrlSafe.value }), undefined),
);
const textOutput = computed(() => decoded.value ?? '');
const { copy: copyText } = useCopy({ source: textOutput, text: t('tools.base64-string-converter.copiedDecodedString') });
const b64ValidationRules = computed(() => [
  {
    message: t('tools.base64-string-converter.invalidBase64'),
    validator: () => decoded.value !== undefined,
  },
]);
const b64ValidationWatch = [decodeUrlSafe, locale];
</script>

<template>
  <c-card :title="t('tools.base64-string-converter.stringToBase64')">
    <n-form-item :label="t('tools.base64-string-converter.encodeUrlSafe')" label-placement="left">
      <n-switch v-model:value="encodeUrlSafe" :aria-label="t('tools.base64-string-converter.encodeUrlSafe')" />
    </n-form-item>
    <c-input-text
      v-model:value="textInput"
      multiline
      :placeholder="t('tools.base64-string-converter.stringToEncodePlaceholder')"
      rows="5"
      :label="t('tools.base64-string-converter.stringToEncode')"
      raw-text
      mb-5
    />

    <c-input-text
      :label="t('tools.base64-string-converter.base64OfString')"
      :value="base64Output"
      multiline
      readonly
      :placeholder="t('tools.base64-string-converter.base64OfStringPlaceholder')"
      rows="5"
      mb-5
    />

    <div flex justify-center>
      <c-button :disabled="!base64Output" @click="copyTextBase64(undefined, { notificationMessage: t('tools.base64-string-converter.copiedBase64') })">
        {{ t('tools.base64-string-converter.copyBase64') }}
      </c-button>
    </div>
  </c-card>

  <c-card :title="t('tools.base64-string-converter.base64ToString')">
    <n-form-item :label="t('tools.base64-string-converter.decodeUrlSafe')" label-placement="left">
      <n-switch v-model:value="decodeUrlSafe" :aria-label="t('tools.base64-string-converter.decodeUrlSafe')" />
    </n-form-item>
    <c-input-text
      v-model:value="base64Input"
      raw-text
      multiline
      :placeholder="t('tools.base64-string-converter.base64ToDecodePlaceholder')"
      rows="5"
      :validation-rules="b64ValidationRules"
      :validation-watch="b64ValidationWatch"
      :label="t('tools.base64-string-converter.base64ToDecode')"
      mb-5
    />

    <c-input-text
      :value="textOutput"
      :label="t('tools.base64-string-converter.decodedString')"
      :placeholder="t('tools.base64-string-converter.decodedStringPlaceholder')"
      multiline
      rows="5"
      readonly
      mb-5
    />

    <div flex justify-center>
      <c-button :disabled="!textOutput" @click="copyText(undefined, { notificationMessage: t('tools.base64-string-converter.copiedDecodedString') })">
        {{ t('tools.base64-string-converter.copyDecodedString') }}
      </c-button>
    </div>
  </c-card>
</template>
