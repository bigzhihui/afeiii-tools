<script setup lang="ts">
import { searchStatusCodes } from './http-status-codes.service';

const { t, locale } = useI18n();
const search = ref('');
const groups = computed(() => searchStatusCodes(search.value, locale.value.startsWith('zh')));
const count = computed(() => groups.value.reduce((sum, group) => sum + group.codes.length, 0));
</script>

<template>
  <div>
    <c-input-text
      v-model:value="search"
      :label="t('tools.http-status-codes.searchLabel')"
      :placeholder="t('tools.http-status-codes.searchPlaceholder')"
      test-id="status-query"
      autofocus
      raw-text
      clearable
      mb-4
    />
    <p v-if="search.trim()" role="status" mb-4>
      {{ count ? t('tools.http-status-codes.searchResults', [count]) : t('tools.http-status-codes.empty') }}
    </p>

    <div v-for="{ codes, category } of groups" :key="category" mb-8>
      <h2 mb-2 text-xl>
        {{ t(`tools.http-status-codes.categories.c${category.slice(0, 3)}`) }}
      </h2>
      <c-card v-for="{ code, description, name, type } of codes" :key="code" mb-2>
        <div text-lg font-bold data-test-id="status-name">
          {{ code }} {{ name }}
        </div>
        <div op-70>
          {{ description }} {{ type !== 'HTTP' ? t('tools.http-status-codes.forType', { type: 'WebDAV' }) : '' }}
        </div>
      </c-card>
    </div>
  </div>
</template>
