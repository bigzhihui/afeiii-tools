<script setup lang="ts">
import PdfPracticeDownload from '@/components/PdfPracticeDownload.vue';

const { t } = useI18n();
const repoUrl = 'https://github.com/PDFMathTranslate/PDFMathTranslate';
</script>

<template>
  <div min-w-0 w-full flex flex-col gap-4>
    <c-alert data-test-id="pdf-translate-notice">
      {{ t('tools.pdf-translate.thirdParty') }}
    </c-alert>
    <c-card :title="t('tools.pdf-translate.practice')">
      <p mt-0>
        {{ t('tools.pdf-translate.steps') }}
      </p>
      <div flex flex-wrap gap-3>
        <PdfPracticeDownload kind="translation">
          {{ t('tools.pdf-translate.sample') }}
        </PdfPracticeDownload>
        <c-button type="primary" href="https://pdf2zh.com/" target="_blank" rel="noopener noreferrer" data-test-id="pdf-translate-open">
          {{ t('tools.pdf-translate.open') }} ↗
        </c-button>
      </div>
    </c-card>
    <c-card :title="t('tools.pdf-translate.checkTitle')">
      <p mt-0>
        {{ t('tools.pdf-translate.limits') }}
      </p>
      <p>{{ t('tools.pdf-translate.scan') }}</p>
      <div flex flex-wrap gap-3>
        <router-link to="/pdf-extract-pages" data-test-id="extract">
          {{ t('tools.pdf-translate.extract') }}
        </router-link>
        <router-link to="/more-pdf-tools" data-test-id="ocr">
          {{ t('tools.pdf-translate.ocr') }}
        </router-link>
      </div>
    </c-card>
    <c-card :title="t('tools.pdf-translate.desktopTitle')">
      <p mt-0>
        {{ t('tools.pdf-translate.desktopNote') }}
      </p>
      <div flex flex-wrap gap-3>
        <a :href="`${repoUrl}/releases`" target="_blank" rel="noopener noreferrer" data-test-id="pdf-translate-desktop">
          {{ t('tools.pdf-translate.desktop') }} ↗
        </a>
        <a :href="repoUrl" target="_blank" rel="noopener noreferrer" data-test-id="pdf-translate-repo">
          {{ t('tools.pdf-translate.repo') }} ↗
        </a>
      </div>
    </c-card>
  </div>
</template>

<style scoped>
a:not(.c-button) {
  color: inherit;
  text-underline-offset: 3px;
}
:deep(.c-button) {
  max-width: 100%;
  height: auto;
  min-height: 36px;
  line-height: 1.4;
  padding-block: 6px;
}
</style>
