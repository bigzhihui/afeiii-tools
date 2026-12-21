<script setup lang="ts">
import { normalizeList } from './email-normalizer.service';
import { useCopy } from '@/composable/copy';

const { t } = useI18n();
const emails = ref('');
const deduplicate = ref(false);
const list = computed(() => normalizeList(emails.value, deduplicate.value));
const output = computed(() => list.value.results.join('\n'));
const { copy } = useCopy({ source: output, text: () => t('common.copied') });
</script>

<template>
  <div flex flex-col gap-3>
    <c-input-text
      v-model:value="emails" :label="t('tools.email-normalizer.rawEmails')"
      :placeholder="t('tools.email-normalizer.rawEmailsPlaceholder')" rows="5" multiline raw-text monospace
    />
    <n-checkbox v-model:checked="deduplicate">
      {{ t('tools.email-normalizer.deduplicate') }}
    </n-checkbox>
    <div v-if="list.invalid.length" role="status" break-words>
      {{ t('tools.email-normalizer.skipped', [list.invalid.join(', ')]) }}
    </div>
    <c-input-text
      :value="output" :label="t('tools.email-normalizer.normalizedEmails', [list.results.length])"
      :placeholder="t('tools.email-normalizer.normalizedEmailsPlaceholder')" rows="5" multiline raw-text readonly monospace
    />
    <div flex flex-wrap justify-center gap-2>
      <c-button @click="emails = ''">
        {{ t('common.clear') }}
      </c-button>
      <c-button :disabled="!output" :aria-disabled="!output" @click="copy()">
        {{ t('tools.email-normalizer.copyButton') }}
      </c-button>
    </div>
  </div>
</template>
