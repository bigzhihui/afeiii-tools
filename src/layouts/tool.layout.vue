<script lang="ts" setup>
import { useRoute } from 'vue-router';

import BaseLayout from './base.layout.vue';
import links from '@/afeiii-links.json';
import relatedTools from '@/related-tools.json';
import FavoriteButton from '@/components/FavoriteButton.vue';
import type { Tool } from '@/tools/tools.types';

const route = useRoute();
const { t, te, locale } = useI18n();

const i18nKey = computed<string>(() => (route.matched.at(-1)?.path ?? route.path).slice(1));
const toolTitle = computed<string>(() => t(`tools.${i18nKey.value}.title`, String(route.meta.name)));
const toolDescription = computed<string>(() => t(`tools.${i18nKey.value}.description`, String(route.meta.description)));

const guides = computed(() => locale.value.startsWith('zh')
  ? links.guides.filter(guide => guide.path === `/${i18nKey.value}`)
  : []);
const recommendations: Record<string, string[]> = relatedTools;
const related = computed(() => recommendations[i18nKey.value] ?? []);
</script>

<template>
  <BaseLayout>
    <div class="tool-layout">
      <div class="tool-header">
        <div flex flex-nowrap items-center justify-between>
          <n-h1>
            {{ toolTitle }}
          </n-h1>

          <div>
            <FavoriteButton :tool="{ name: route.meta.name, path: route.path } as Tool" />
          </div>
        </div>

        <div class="separator" />

        <div class="description">
          {{ toolDescription }}
        </div>
      </div>
    </div>

    <div class="tool-content">
      <p v-if="te(`tools.${i18nKey}.sensitiveNotice`)" data-sensitive-notice class="mb-4 text-sm">
        {{ t(`tools.${i18nKey}.sensitiveNotice`) }}
      </p>
      <p v-if="te(`tools.${i18nKey}.storageNotice`)" data-storage-notice class="mb-4 text-sm">
        {{ t(`tools.${i18nKey}.storageNotice`) }}
      </p>
      <slot />
    </div>

    <ToolGuide :tool-key="i18nKey" />

    <nav v-if="guides.length" class="related-tools" aria-label="使用指南">
      <h2>使用指南</h2>
      <ul>
        <li v-for="guide in guides" :key="guide.href">
          <a :href="guide.href" target="_blank" rel="noopener noreferrer">{{ guide.label }}</a>
        </li>
      </ul>
    </nav>

    <nav v-if="related.length" class="related-tools" :aria-label="t('home.relatedTools')">
      <h2>{{ t('home.relatedTools') }}</h2>
      <ul>
        <li v-for="key in related" :key="key">
          <RouterLink :to="`/${key}`">
            {{ t(`tools.${key}.title`) }}
          </RouterLink>
        </li>
      </ul>
    </nav>
  </BaseLayout>
</template>

<style lang="less" scoped>
.related-tools {
  max-width: 600px;
  margin: 32px auto;

  h2 {
    font-size: 18px;
    font-weight: 500;
    margin: 0 0 12px;
  }

  ul {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    list-style: none;
    margin: 0;
    padding: 0;
  }

  a {
    display: block;
    padding: 8px 12px;
    border: 1px solid rgba(128, 128, 128, 0.35);
    border-radius: 6px;
    color: inherit;
    text-decoration: none;

    &:hover, &:focus-visible {
      border-color: currentColor;
      text-decoration: underline;
    }
  }
}

.tool-content {
  display: flex;
  flex-direction: row;
  justify-content: center;
  align-items: flex-start;
  flex-wrap: wrap;
  gap: 16px;

  ::v-deep(& > *) {
    flex: 0 1 600px;
  }
}

.tool-layout {
  max-width: 600px;
  margin: 0 auto;
  box-sizing: border-box;

  .tool-header {
    padding: 40px 0;
    width: 100%;

    .n-h1 {
      opacity: 0.9;
      font-size: 40px;
      font-weight: 400;
      margin: 0;
      line-height: 1;
    }

    .separator {
      width: 200px;
      height: 2px;
      background: rgb(161, 161, 161);
      opacity: 0.2;

      margin: 10px 0;
    }

    .description {
      margin: 0;

      opacity: 0.7;
    }
  }
}
</style>
