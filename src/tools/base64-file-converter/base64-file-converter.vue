<script setup lang="ts">
import { useCopy } from '@/composable/copy';
import { parseBase64File, useDownloadFileFromBase64Refs } from '@/composable/downloadBase64';
import { useValidation } from '@/composable/validation';

const { t, locale } = useI18n();
const fileName = ref('file');
const fileExtension = ref('');
const base64Input = ref('');
const file = computed(() => parseBase64File(base64Input.value));
const { download } = useDownloadFileFromBase64Refs({
  source: computed(() => file.value?.url ?? ''),
  filename: computed(() => fileName.value.trim() || 'file'),
  extension: computed(() => fileExtension.value.trim().replace(/^\.+/, '')),
});
const base64InputValidation = useValidation({
  source: base64Input,
  watch: [locale],
  rules: computed(() => [{
    message: t('tools.base64-file-converter.invalidBase64'),
    validator: (value: string) => !value.trim() || !!file.value,
  }]),
});

const preview = ref('');
const previewError = ref(false);
watch(file, (value, oldValue) => {
  preview.value = '';
  previewError.value = false;
  if (!fileExtension.value || fileExtension.value === oldValue?.extension) {
    fileExtension.value = value?.extension ?? '';
  }
});

function previewImage() {
  previewError.value = false;
  preview.value = file.value?.url ?? '';
}

const fileBase64 = ref('');
const readFailed = ref(false);
const { copy: copyFileBase64 } = useCopy({
  source: fileBase64,
  text: computed(() => t('tools.base64-file-converter.copied')),
});

let reader: FileReader | undefined;
function onUpload(selected: File) {
  reader?.abort();
  fileBase64.value = '';
  readFailed.value = selected.size === 0;
  if (readFailed.value) {
    return;
  }
  const current = new FileReader();
  reader = current;
  current.onload = () => {
    fileBase64.value = String(current.result);
  };
  current.onerror = () => {
    readFailed.value = true;
  };
  current.readAsDataURL(selected);
}
onBeforeUnmount(() => reader?.abort());
</script>

<template>
  <c-card :title="$t('tools.base64-file-converter.base64ToFileTitle')">
    <n-grid cols="3" x-gap="12">
      <n-gi span="2">
        <c-input-text
          v-model:value="fileName"
          :label="$t('tools.base64-file-converter.fileNameLabel')"
          :placeholder="$t('tools.base64-file-converter.fileNamePlaceholder')"
          mb-2
        />
      </n-gi>
      <n-gi>
        <c-input-text
          v-model:value="fileExtension"
          :label="$t('tools.base64-file-converter.extensionLabel')"
          :placeholder="$t('tools.base64-file-converter.extensionPlaceholder')"
          mb-2
        />
      </n-gi>
    </n-grid>
    <c-input-text
      v-model:value="base64Input"
      :label="t('tools.base64-file-converter.inputLabel')"
      raw-text
      multiline
      :placeholder="$t('tools.base64-file-converter.base64InputPlaceholder')"
      rows="5"
      :validation="base64InputValidation"
      mb-2
    />

    <div v-if="preview" flex justify-center py-2>
      <img
        :src="preview"
        :alt="t('tools.base64-file-converter.previewImage')"
        style="max-width: 100%; max-height: 400px;"
        @error="preview = ''; previewError = true"
      >
    </div>
    <p v-if="previewError" role="alert">
      {{ t('tools.base64-file-converter.previewError') }}
    </p>

    <div flex flex-wrap justify-center gap-3>
      <c-button :disabled="!file" :aria-disabled="!file" @click="previewImage()">
        {{ $t('tools.base64-file-converter.previewImage') }}
      </c-button>
      <c-button :disabled="!file" :aria-disabled="!file" @click="download()">
        {{ $t('tools.base64-file-converter.downloadFile') }}
      </c-button>
    </div>
  </c-card>

  <c-card :title="$t('tools.base64-file-converter.fileToBase64Title')">
    <c-file-upload :title="$t('tools.base64-file-converter.uploadPrompt')" @file-upload="onUpload" />
    <p v-if="readFailed" role="alert">
      {{ t('tools.base64-file-converter.readFailed') }}
    </p>
    <c-input-text
      :value="fileBase64"
      :label="t('tools.base64-file-converter.outputLabel')"
      multiline
      readonly
      :placeholder="$t('tools.base64-file-converter.fileBase64Placeholder')"
      rows="5"
      my-2
    />

    <div flex justify-center>
      <c-button :disabled="!fileBase64" :aria-disabled="!fileBase64" @click="copyFileBase64()">
        {{ $t('tools.base64-file-converter.copyButton') }}
      </c-button>
    </div>
  </c-card>
</template>
