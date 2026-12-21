<script setup lang="ts">
import { createPlaceholder } from './svg-placeholder-generator.service';
import { useCopy } from '@/composable/copy';
import { useDownloadFileFromBase64 } from '@/composable/downloadBase64';
import { textToBase64 } from '@/utils/base64';

const { t } = useI18n();
const form = reactive({
  width: '600',
  height: '350',
  fontSize: '26',
  bgColor: '#cccccc',
  fgColor: '#333333',
  customText: '',
  useExactSize: true,
});
const sizes = ['width', 'height', 'fontSize'] as const;
const colors = ['bgColor', 'fgColor'] as const;
const result = computed(() => createPlaceholder(form));
const uri = computed(() => result.value.svg ? `data:image/svg+xml;base64,${textToBase64(result.value.svg)}` : '');
const { copy } = useCopy({ text: () => t('common.copied') });
const { download } = useDownloadFileFromBase64({ source: uri, filename: 'placeholder.svg' });
</script>

<template>
  <div flex flex-col gap-4>
    <div grid gap-3 sm:grid-cols-3>
      <c-input-text
        v-for="key in sizes" :key="key" v-model:value="form[key]" :test-id="key" raw-text
        :label="t(`tools.svg-placeholder-generator.${key}`)" placeholder="px"
      />
    </div>
    <div grid gap-3 sm:grid-cols-2>
      <c-input-text
        v-for="key in colors" :key="key" v-model:value="form[key]" :test-id="key" raw-text
        :label="t(`tools.svg-placeholder-generator.${key}`)" placeholder="#rrggbb"
      >
        <template #suffix>
          <input
            type="color" :value="/^#[a-f0-9]{6}/i.test(form[key]) ? form[key].slice(0, 7) : '#000000'"
            :aria-label="t(`tools.svg-placeholder-generator.${key}`)"
            @input="form[key] = ($event.target as HTMLInputElement).value + (form[key].length === 9 ? form[key].slice(7) : '')"
          >
        </template>
      </c-input-text>
    </div>
    <c-input-text
      v-model:value="form.customText" test-id="label" :label="t('tools.svg-placeholder-generator.customText')"
      :placeholder="t('tools.svg-placeholder-generator.customTextPlaceholder', [form.width, form.height])" raw-text clearable
    />
    <n-checkbox v-model:checked="form.useExactSize">
      {{ t('tools.svg-placeholder-generator.useExactSize') }}
    </n-checkbox>
    <div v-if="result.error" role="status">
      {{ t(`tools.svg-placeholder-generator.${result.error}`) }}
    </div>
    <img v-else :src="uri" :alt="t('tools.svg-placeholder-generator.preview')" style="width: 100%; max-height: 240px; object-fit: contain">
    <div flex flex-wrap justify-center gap-2>
      <c-button data-test-id="copy-svg" :disabled="!uri" :aria-disabled="!uri" @click="copy(result.svg)">
        {{ t('tools.svg-placeholder-generator.copySvg') }}
      </c-button>
      <c-button data-test-id="copy-uri" :disabled="!uri" :aria-disabled="!uri" @click="copy(uri)">
        {{ t('tools.svg-placeholder-generator.copyBase64') }}
      </c-button>
      <c-button data-test-id="download" :disabled="!uri" :aria-disabled="!uri" @click="download()">
        {{ t('tools.svg-placeholder-generator.downloadSvg') }}
      </c-button>
    </div>
    <c-input-text
      :value="result.svg" :label="t('tools.svg-placeholder-generator.svgHtmlElement')"
      raw-text multiline rows="5" placeholder="—" readonly monospace
    />
    <c-input-text
      :value="uri" :label="t('tools.svg-placeholder-generator.svgInBase64')"
      raw-text multiline rows="3" placeholder="—" readonly monospace
    />
  </div>
</template>

<style scoped>
input[type="color"] {
  width: 36px;
  height: 28px;
  padding: 0;
  border: 0;
  background: transparent;
  cursor: pointer;
}
</style>
