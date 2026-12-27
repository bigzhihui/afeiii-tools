<script setup lang="ts">
import links from '@/afeiii-links.json';
import PdfPracticeDownload from '@/components/PdfPracticeDownload.vue';

const { t, locale } = useI18n();
const site = computed(() => locale.value.startsWith('zh') ? links.navigation.pdf.href : links.navigation.pdf.home);
const tools = ['ocr-pdf', 'compress-pdf', 'edit-pdf', 'pdf-to-word'];
</script>

<template>
  <div min-w-0 w-full>
    <p mb-3 mt-0>
      {{ t('tools.more-pdf-tools.about') }}
    </p>
    <div class="tasks">
      <a
        v-for="slug in tools" :key="slug" :href="site + slug" :data-test-id="slug"
        target="_blank" rel="noopener noreferrer"
      >
        <strong>{{ t(`tools.more-pdf-tools.tasks.${slug}.title`) }} ↗</strong>
        <span>{{ t(`tools.more-pdf-tools.tasks.${slug}.hint`) }}</span>
      </a>
    </div>
    <p data-test-id="more-pdf-tools-privacy">
      {{ t('tools.more-pdf-tools.privacy') }}
    </p>
    <c-card :title="t('tools.more-pdf-tools.practice')">
      <p mt-0>
        {{ t('tools.more-pdf-tools.steps') }}
      </p>
      <PdfPracticeDownload kind="scan">
        {{ t('tools.more-pdf-tools.sample') }}
      </PdfPracticeDownload>
    </c-card>
    <div mt-4 flex flex-wrap items-center gap-3>
      <a :href="site" target="_blank" rel="noopener noreferrer" data-test-id="more-pdf-tools-open">
        {{ t('tools.more-pdf-tools.open') }} ↗
      </a>
      <a href="https://github.com/bigzhihui/afeiii-pdf" target="_blank" rel="noopener noreferrer" data-test-id="more-pdf-tools-repo">
        {{ t('tools.more-pdf-tools.repo') }} ↗
      </a>
    </div>
  </div>
</template>

<style scoped>
.tasks {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 220px), 1fr));
  gap: 12px;
}
a {
  color: inherit;
  text-underline-offset: 3px;
}
.tasks a {
  display: grid;
  gap: 4px;
  padding: 16px;
  border-radius: 6px;
  border: 1px solid #8886;
  text-decoration: none;
}
.tasks a:hover, .tasks a:focus-visible {
  border-color: currentColor;
}
.tasks span { opacity: 0.8; }
</style>
