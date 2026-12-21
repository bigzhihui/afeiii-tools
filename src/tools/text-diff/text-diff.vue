<script setup lang="ts">
const DiffResult = defineAsyncComponent(() => import('@/ui/c-diff-editor/c-diff-editor.vue'));
const original = ref('');
const modified = ref('');
const status = computed(() => {
  if (!original.value && !modified.value) {
    return 'empty';
  }
  return original.value === modified.value ? 'same' : 'different';
});
</script>

<template>
  <c-card w-full>
    <div grid grid-cols-1 gap-3 sm:grid-cols-2>
      <c-input-text
        v-model:value="original"
        :label="$t('tools.text-diff.original')"
        :placeholder="$t('tools.text-diff.originalTextPlaceholder')"
        test-id="original"
        multiline
        monospace
        raw-text
        rows="6"
      />
      <c-input-text
        v-model:value="modified"
        :label="$t('tools.text-diff.modified')"
        :placeholder="$t('tools.text-diff.modifiedTextPlaceholder')"
        test-id="modified"
        multiline
        monospace
        raw-text
        rows="6"
      />
    </div>
    <p role="status" my-3>
      {{ $t(`tools.text-diff.${status}`) }}
    </p>
    <DiffResult v-if="status === 'different'" :original-text="original" :modified-text="modified" />
  </c-card>
</template>
