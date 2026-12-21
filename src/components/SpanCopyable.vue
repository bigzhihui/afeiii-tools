<script setup lang="ts">
import { useCopy } from '@/composable/copy';

const props = withDefaults(defineProps<{ value?: string }>(), { value: '' });
const { value } = toRefs(props);

const { t } = useI18n();

const { copy, isJustCopied } = useCopy({ source: value, createToast: false });
const tooltipText = computed(() => isJustCopied.value ? t('common.copied') : t('common.copyToClipboard'));
</script>

<template>
  <c-tooltip :tooltip="tooltipText">
    <button type="button" class="copy-value" :aria-label="`${tooltipText} ${value}`" @click="copy()">
      {{ value }}
    </button>
  </c-tooltip>
</template>

<style scoped>
.copy-value {
  background: transparent;
  border: 0;
  padding: 0;
  color: inherit;
  cursor: pointer;
  font: inherit;
  font-family: monospace;
  text-align: inherit;
  overflow-wrap: anywhere;
}
</style>
