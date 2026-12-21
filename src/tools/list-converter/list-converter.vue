<script setup lang="ts">
import { useStorage } from '@vueuse/core';
import { useI18n } from 'vue-i18n';
import { convert } from './list-converter.models';
import type { ConvertOptions } from './list-converter.types';

const { t, locale } = useI18n();

const sortOrderOptions = computed(() => [
  { label: t('tools.list-converter.originalOrder'), value: 'original' },
  { label: t('tools.list-converter.reverseOrder'), value: 'reverse' },
  { label: t('tools.list-converter.sortAscending'), value: 'asc' },
  { label: t('tools.list-converter.sortDescending'), value: 'desc' },
]);

const conversionConfig = useStorage<ConvertOptions>('list-converter:conversionConfig', {
  lowerCase: false,
  trimItems: true,
  removeDuplicates: true,
  keepLineBreaks: false,
  itemPrefix: '',
  itemSuffix: '',
  listPrefix: '',
  listSuffix: '',
  reverseList: false,
  sortList: null,
  separator: ', ',
});

// Preserve saved settings while making the order options mutually exclusive.
const order = computed({
  get: () => conversionConfig.value.reverseList ? 'reverse' : conversionConfig.value.sortList ?? 'original',
  set: (value: string) => {
    conversionConfig.value.reverseList = value === 'reverse';
    conversionConfig.value.sortList = value === 'asc' || value === 'desc' ? value : null;
  },
});

function transformer(value: string) {
  return convert(value, conversionConfig.value);
}
</script>

<template>
  <div style="flex: 0 0 100%">
    <div style="margin: 0 auto; max-width: 600px">
      <c-card>
        <div flex flex-wrap gap-4>
          <div>
            <n-form-item
              :label="$t('tools.list-converter.trimItems')"
              label-placement="left"
              label-width="150"
              :show-feedback="false"
              mb-2
            >
              <n-switch v-model:value="conversionConfig.trimItems" :aria-label="$t('tools.list-converter.trimItems')" />
            </n-form-item>
            <n-form-item
              :label="$t('tools.list-converter.removeDuplicates')"
              label-placement="left"
              label-width="150"
              :show-feedback="false"
              mb-2
            >
              <n-switch v-model:value="conversionConfig.removeDuplicates" :aria-label="$t('tools.list-converter.removeDuplicates')" data-test-id="removeDuplicates" />
            </n-form-item>
            <n-form-item
              :label="$t('tools.list-converter.lowerCase')"
              label-placement="left"
              label-width="150"
              :show-feedback="false"
              mb-2
            >
              <n-switch v-model:value="conversionConfig.lowerCase" :aria-label="$t('tools.list-converter.lowerCase')" />
            </n-form-item>
            <n-form-item
              :label="$t('tools.list-converter.keepLineBreaks')"
              label-placement="left"
              label-width="150"
              :show-feedback="false"
              mb-2
            >
              <n-switch v-model:value="conversionConfig.keepLineBreaks" :aria-label="$t('tools.list-converter.keepLineBreaks')" />
            </n-form-item>
          </div>
          <div style="flex: 1 1 280px; min-width: 0">
            <c-select
              :key="locale"
              v-model:value="order"
              :label="$t('tools.list-converter.sortList')"
              label-position="left"
              label-width="94px"
              label-align="right"
              mb-2
              :options="sortOrderOptions"
              w-full
              data-test-id="sortList"
            />

            <c-input-text
              v-model:value="conversionConfig.separator"
              :label="$t('tools.list-converter.separator')"
              label-position="left"
              label-width="94px"
              label-align="right"
              mb-2
              test-id="separator"
              placeholder=","
            />

            <n-form-item
              :label="$t('tools.list-converter.wrapItem')"
              label-placement="left"
              label-width="94"
              :show-feedback="false"
              mb-2
            >
              <c-input-text
                v-model:value="conversionConfig.itemPrefix"
                :placeholder="$t('tools.list-converter.itemPrefix')"
                test-id="itemPrefix"
              />
              <c-input-text
                v-model:value="conversionConfig.itemSuffix"
                :placeholder="$t('tools.list-converter.itemSuffix')"
                test-id="itemSuffix"
              />
            </n-form-item>
            <n-form-item
              :label="$t('tools.list-converter.wrapList')"
              label-placement="left"
              label-width="94"
              :show-feedback="false"
              mb-2
            >
              <c-input-text
                v-model:value="conversionConfig.listPrefix"
                :placeholder="$t('tools.list-converter.listPrefix')"
                test-id="listPrefix"
              />
              <c-input-text
                v-model:value="conversionConfig.listSuffix"
                :placeholder="$t('tools.list-converter.listSuffix')"
                test-id="listSuffix"
              />
            </n-form-item>
          </div>
        </div>
      </c-card>
    </div>
  </div>
  <format-transformer
    :input-label="$t('tools.list-converter.inputLabel')"
    :input-placeholder="$t('tools.list-converter.inputPlaceholder')"
    :output-label="$t('tools.list-converter.outputLabel')"
    :transformer="transformer"
  />
</template>
