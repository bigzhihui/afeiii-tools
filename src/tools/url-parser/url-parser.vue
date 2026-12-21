<script setup lang="ts">
import { useI18n } from 'vue-i18n';
import InputCopyable from '../../components/InputCopyable.vue';
import { isNotThrowing } from '@/utils/boolean';
import { withDefaultOnError } from '@/utils/defaults';

const { t } = useI18n();

const urlToParse = ref('https://example.org/search?tag=vue&tag=ts&q=red+blue#results');

const urlParsed = computed(() => withDefaultOnError(() => new URL(urlToParse.value), undefined));
const params = computed(() => Array.from(urlParsed.value?.searchParams.entries() ?? []));
const urlValidationRules = computed(() => [
  {
    validator: (value: string) => isNotThrowing(() => new URL(value)),
    message: t('tools.url-parser.invalidUrl'),
  },
]);

const properties = computed<{ title: string; key: keyof URL }[]>(() => [
  { title: t('tools.url-parser.properties.protocol'), key: 'protocol' },
  { title: t('tools.url-parser.properties.origin'), key: 'origin' },
  { title: t('tools.url-parser.properties.username'), key: 'username' },
  { title: t('tools.url-parser.properties.password'), key: 'password' },
  { title: t('tools.url-parser.properties.hostname'), key: 'hostname' },
  { title: t('tools.url-parser.properties.port'), key: 'port' },
  { title: t('tools.url-parser.properties.pathname'), key: 'pathname' },
  { title: t('tools.url-parser.properties.search'), key: 'search' },
  { title: t('tools.url-parser.properties.hash'), key: 'hash' },
]);
</script>

<template>
  <c-card>
    <c-input-text
      v-model:value="urlToParse"
      :label="t('tools.url-parser.inputLabel')"
      :placeholder="t('tools.url-parser.inputPlaceholder')"
      raw-text
      :validation-rules="urlValidationRules"
    />

    <n-divider />

    <InputCopyable
      v-for="{ title, key } in properties"
      :key="key"
      :label="title"
      :value="(urlParsed?.[key] as string) ?? ''"
      readonly
      label-position="left"
      label-width="140px"
      mb-2
      placeholder=" "
    />

    <div
      v-for="([k, v], index) in params"
      :key="index"
      class="query-param"
      mb-2
      w-full
      flex
    >
      <div class="query-arrow">
        <icon-mdi-arrow-right-bottom />
      </div>

      <InputCopyable :value="k" :placeholder="t('tools.url-parser.emptyName')" readonly />
      <InputCopyable :value="v" :placeholder="t('tools.url-parser.emptyValue')" readonly />
    </div>
  </c-card>
</template>

<style lang="less" scoped>
.query-param {
  gap: 4px;
  align-items: center;

  > * { min-width: 0; }
}

.query-arrow { flex: 0 0 140px; }

@media (max-width: 600px) {
  .query-arrow { display: none; }
}

.n-input-group-label {
  text-align: right;
}
.n-input-group {
  margin: 2px 0;
}
</style>
