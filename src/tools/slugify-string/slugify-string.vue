<script setup lang="ts">
import slugify from '@sindresorhus/slugify';
import { useI18n } from 'vue-i18n';
import { useValidation } from '@/composable/validation';
import { useCopy } from '@/composable/copy';

const { t } = useI18n();

const input = ref('');
const keepChinese = ref(true);
const slug = computed(() => {
  const preserveCharacters = keepChinese.value ? [...new Set(input.value.match(/\p{Script=Han}/gu))] : [];
  return slugify(input.value, { preserveCharacters });
});
const rules = computed(() => [{
  validator: () => !input.value.trim() || slug.value.length > 0,
  message: t(keepChinese.value ? 'tools.slugify-string.empty' : 'tools.slugify-string.emptyAscii'),
}]);
const validation = useValidation({ source: input, rules, watch: [rules] });
const { copy } = useCopy({ source: slug });
</script>

<template>
  <div>
    <c-input-text
      v-model:value="input"
      :validation="validation"
      test-id="slug-input"
      multiline
      :placeholder="t('tools.slugify-string.inputPlaceholder')"
      :label="t('tools.slugify-string.inputLabel')"
      autofocus
      raw-text
      mb-5
    />

    <n-form-item :label="t('tools.slugify-string.keepChinese')" label-placement="left" :show-feedback="false" mb-5>
      <n-switch v-model:value="keepChinese" :aria-label="t('tools.slugify-string.keepChinese')" />
    </n-form-item>

    <c-input-text
      :value="slug"
      test-id="slug-output"
      multiline
      readonly
      :placeholder="t('tools.slugify-string.slugPlaceholder')"
      :label="t('tools.slugify-string.slugLabel')"
      mb-5
    />

    <div flex justify-center>
      <c-button :disabled="slug.length === 0" :aria-disabled="slug.length === 0" @click="copy(undefined, { notificationMessage: t('tools.slugify-string.copied') })">
        {{ t('tools.slugify-string.copySlug') }}
      </c-button>
    </div>
  </div>
</template>
