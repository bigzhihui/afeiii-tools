<script setup lang="ts">
import { validate } from 'uuid';
import { generateUuids, namespaces, versions } from './uuid-generator.service';
import GenerationCount from '@/components/GenerationCount.vue';
import { useCopy } from '@/composable/copy';
import { generationCount } from '@/utils/generation-count';

const { t } = useI18n();
const version = useStorage<typeof versions[number]>('uuid-generator:version', 'v4');
if (!versions.includes(version.value)) {
  version.value = 'v4';
}
const quantity = useStorage('uuid-generator:quantity', '1');
const count = computed(() => generationCount(quantity.value, 50));
const namespace = ref<string>(namespaces.URL);
const name = ref('');
const batch = computed(() => version.value === 'v1' || version.value === 'v4');
const uuids = ref('');
function refresh() {
  uuids.value = generateUuids(version.value, count.value, namespace.value, name.value);
}
watch([version, count, namespace, name], refresh, { immediate: true });
const error = computed(() => {
  if (uuids.value) {
    return '';
  }
  if (batch.value) {
    return t('tools.uuid-generator.invalidCount');
  }
  return validate(namespace.value.trim()) ? t('tools.uuid-generator.invalidName') : t('tools.uuid-generator.invalid');
});
const { copy } = useCopy({ source: uuids, text: () => t('common.copied') });
</script>

<template>
  <div flex flex-col gap-3>
    <div>{{ t('tools.uuid-generator.version') }}</div>
    <div flex flex-wrap gap-2>
      <c-button v-for="v in versions" :key="v" :aria-pressed="version === v" :type="version === v ? 'primary' : 'default'" @click="version = v">
        {{ v }}
      </c-button>
    </div>
    <GenerationCount v-if="batch" v-model:value="quantity" :max="50" :label="t('tools.uuid-generator.quantity')" />
    <template v-else-if="version !== 'NIL'">
      <div flex flex-wrap gap-2>
        <c-button
          v-for="(id, preset) in namespaces" :key="preset"
          :aria-pressed="namespace.trim().toLowerCase() === id" :type="namespace.trim().toLowerCase() === id ? 'primary' : 'default'"
          @click="namespace = id"
        >
          {{ preset }}
        </c-button>
      </div>
      <c-input-text v-model:value="namespace" :label="t('tools.uuid-generator.namespace')" :placeholder="namespaces.DNS" raw-text />
      <c-input-text v-model:value="name" :label="t('tools.uuid-generator.name')" :placeholder="t('tools.uuid-generator.namePlaceholder')" raw-text />
    </template>
    <div v-if="error" role="status">
      {{ error }}
    </div>
    <c-input-text
      :key="batch && count > 8 ? 'list' : 'single'" :value="uuids" raw-text readonly multiline monospace
      placeholder="" :label="t('tools.uuid-generator.output')" :rows="batch && count > 8 ? 8 : 1" :autosize="!batch || count <= 8"
    />
    <div flex justify-center gap-3>
      <c-button :disabled="!uuids" :aria-disabled="!uuids" @click="copy()">
        {{ t('common.copy') }}
      </c-button>
      <c-button v-if="batch" :disabled="!uuids" :aria-disabled="!uuids" @click="refresh">
        {{ t('common.refresh') }}
      </c-button>
    </div>
  </div>
</template>
