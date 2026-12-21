<script setup lang="ts">
const props = defineProps<{ kind: 'merge' | 'pages' | 'rotate' | 'images' | 'unsigned' }>();
const emit = defineEmits<{ (event: 'sample', files: File[]): void }>();
const { t } = useI18n();
const busy = ref(false);
const failed = ref(false);
let active = true;
onBeforeUnmount(() => {
  active = false;
});

async function load() {
  busy.value = true;
  failed.value = false;
  try {
    const { exampleFiles } = await import('@/utils/pdf-examples');
    const files = await exampleFiles(props.kind);
    if (active) {
      emit('sample', files);
    }
  }
  catch {
    failed.value = true;
  }
  finally {
    busy.value = false;
  }
}
</script>

<template>
  <div mt-3 text-center>
    <c-button data-test-id="pdf-example" :disabled="busy" :aria-disabled="busy" @click="load">
      {{ t(busy ? 'tools.pdf-merge.loading' : 'tools.pdf-merge.example') }}
    </c-button>
    <div v-if="failed" role="alert">
      {{ t('tools.pdf-merge.exampleFailed') }}
    </div>
  </div>
</template>
