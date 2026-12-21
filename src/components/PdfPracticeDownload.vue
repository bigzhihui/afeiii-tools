<script setup lang="ts">
import { downloadBlob } from '@/utils/download';

const props = defineProps<{ kind: 'scan' | 'translation' }>();
const { t } = useI18n();
const busy = ref(false);
const failed = ref(false);
let active = true;
onBeforeUnmount(() => {
  active = false;
});

async function download() {
  if (busy.value) {
    return;
  }
  failed.value = false;
  busy.value = true;
  try {
    const { practicePdf } = await import('@/utils/pdf-practice');
    const bytes = await practicePdf(props.kind);
    if (active) {
      downloadBlob(new Blob([bytes], { type: 'application/pdf' }), `${props.kind}-sample.pdf`);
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
  <div>
    <c-button data-test-id="download-example" :disabled="busy" :aria-disabled="busy" @click="download">
      <slot v-if="!busy" />
      <template v-else>
        {{ t('tools.more-pdf-tools.sampleBusy') }}
      </template>
    </c-button>
    <p v-if="failed" role="alert">
      {{ t('tools.more-pdf-tools.sampleFailed') }}
    </p>
  </div>
</template>
