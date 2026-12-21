<script setup lang="ts">
import { checkSignatures } from './pdf-signature-checker.service';
import type { SignatureResult } from './pdf-signature-checker.service';
import PdfExample from '@/components/PdfExample.vue';
import { formatBytes } from '@/utils/convert';

const { t } = useI18n();
const result = shallowRef<SignatureResult | null>(null);
const file = shallowRef<File | null>(null);
let version = 0;

function clear() {
  version++;
  file.value = null;
  result.value = null;
}

onBeforeUnmount(clear);

async function check(selected: File) {
  clear();
  const current = version;
  file.value = selected;
  try {
    const bytes = await selected.arrayBuffer();
    if (version !== current) {
      return;
    }
    const next = await checkSignatures(bytes);
    if (version === current) {
      result.value = next;
    }
  }
  catch {
    if (version === current) {
      result.value = { status: 'invalid' };
    }
  }
}
</script>

<template>
  <div min-w-0 w-full>
    <c-card>
      <c-file-upload :title="t('tools.pdf-signature-checker.uploadTitle')" accept="application/pdf,.pdf" @file-upload="check" />
      <PdfExample v-if="!file" kind="unsigned" @sample="check($event[0])" />
      <p mb-0 text-sm>
        {{ t('tools.pdf-signature-checker.notice') }}
      </p>
    </c-card>
    <c-card v-if="file" mt-4>
      <div flex flex-wrap items-center justify-between gap-2>
        <span min-w-0 break-all>{{ file.name }} · {{ formatBytes(file.size) }}</span>
        <c-button data-test-id="clear" size="small" @click="clear">
          {{ t('tools.pdf-signature-checker.clear') }}
        </c-button>
      </div>
      <div role="status" data-test-id="signature-status" :data-state="result?.status ?? 'loading'" mt-3>
        {{ t(`tools.pdf-signature-checker.${result?.status ?? 'loading'}`) }}
      </div>
    </c-card>
    <template v-if="result?.status === 'parsed'">
      <section v-for="(signature, index) of result.signatures" :key="index" mt-4>
        <h3>{{ t('tools.pdf-signature-checker.signatureCertificates', [index + 1]) }}</h3>
        <p data-test-id="signature-integrity">
          {{ t(signature.integrity ? 'tools.pdf-signature-checker.matches' : 'tools.pdf-signature-checker.mismatch') }}
        </p>
        <pdf-signature-details :signature="signature" />
      </section>
    </template>
  </div>
</template>
