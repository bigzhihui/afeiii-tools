<script setup lang="ts">
import { type ColorField, convertColor, examples } from './color-converter.models';
import InputCopyable from '@/components/InputCopyable.vue';
import { useStyleStore } from '@/stores/style.store';

const { t } = useI18n();
const styleStore = useStyleStore();
const source = ref<{ field: ColorField; value: string }>({ field: 'hex', value: '#1ea54c' });
const converted = computed(() => convertColor(source.value.field, source.value.value));
const fields = computed(() => {
  return (Object.keys(examples) as (keyof typeof examples)[]).map((key) => {
    const value = source.value.field === key ? source.value.value : converted.value?.[key] ?? '';
    return {
      key,
      value,
      label: key === 'name' ? t('tools.color-converter.colorName') : key.toUpperCase(),
      placeholder: key === 'name' && converted.value && !converted.value.name ? t('tools.color-converter.unknown') : examples[key],
    };
  });
});
</script>

<template>
  <c-card>
    <n-form-item
      :label="t('tools.color-converter.colorPicker')"
      :label-placement="styleStore.isSmallScreen ? 'top' : 'left'"
      label-width="110"
      :show-feedback="false"
    >
      <n-color-picker
        :value="converted?.hex ?? null"
        placement="bottom-end"
        @update:value="(value: string) => source = { field: 'picker', value }"
      />
    </n-form-item>
    <div v-for="{ key, label, placeholder, value } in fields" :key="key" mt-2>
      <InputCopyable
        :test-id="`input-${key}`"
        :value="value"
        :label="label"
        :label-position="styleStore.isSmallScreen ? 'top' : 'left'"
        :label-width="styleStore.isSmallScreen ? 'auto' : '110px'"
        :label-align="styleStore.isSmallScreen ? 'left' : 'right'"
        :placeholder="placeholder"
        :multiline="styleStore.isSmallScreen && (key === 'cmyk' || key === 'lch')"
        rows="2"
        :copy-disabled="!converted || !value"
        raw-text
        clearable
        @update:value="(text: string) => source = { field: key, value: text }"
      />
      <n-alert v-if="source.field === key && value.trim() && !converted" type="error" mt-2>
        {{ t('tools.color-converter.invalid', [label, examples[key]]) }}
      </n-alert>
    </div>
  </c-card>
</template>
