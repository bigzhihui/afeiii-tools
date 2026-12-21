<script setup lang="ts">
import { lookupExtensions, lookupMime, mimeEntries, parseExtension, parseMediaType, suggestions } from './mime-types.service';
import SpanCopyable from '@/components/SpanCopyable.vue';

const { t } = useI18n();
const mediaType = ref('');
const filename = ref('');
const extensions = computed(() => lookupExtensions(mediaType.value));
const mime = computed(() => lookupMime(filename.value));
const showTable = ref(false);

function toggleTable(event: Event) {
  showTable.value = (event.currentTarget as HTMLDetailsElement).open;
}
</script>

<template>
  <c-card :title="t('tools.mime-types.mimeToExtensionTitle')">
    <c-input-text
      v-model:value="mediaType"
      :label="t('tools.mime-types.mimeToExtensionDesc')"
      :placeholder="t('tools.mime-types.mimeSelectPlaceholder')"
      test-id="mime-input"
      raw-text
      clearable
    />
    <div v-if="extensions.length" role="status" mt-3>
      {{ t('tools.mime-types.extensionsOfMime', [parseMediaType(mediaType)]) }}
      <div mt-2 flex flex-wrap gap-3 data-test-id="extensions">
        <SpanCopyable v-for="ext in extensions" :key="ext" :value="ext" />
      </div>
    </div>
    <div v-else-if="mediaType.trim()" mt-3>
      <p role="status">
        {{ t('tools.mime-types.noType') }}
      </p>
      <div flex flex-wrap gap-2>
        <c-button v-for="item in suggestions(parseMediaType(mediaType), 'mime')" :key="item" size="small" class="suggestion" @click="mediaType = item">
          {{ item }}
        </c-button>
      </div>
    </div>
  </c-card>

  <c-card :title="t('tools.mime-types.extensionToMimeTitle')">
    <c-input-text
      v-model:value="filename"
      :label="t('tools.mime-types.extensionToMimeDesc')"
      :placeholder="t('tools.mime-types.extensionSelectPlaceholder')"
      test-id="file-input"
      raw-text
      clearable
    />
    <div v-if="mime" role="status" mt-3>
      {{ t('tools.mime-types.mimeOfExtension', [parseExtension(filename)]) }}
      <div mt-2 data-test-id="mime-result">
        <SpanCopyable :value="mime" />
      </div>
    </div>
    <div v-else-if="filename.trim()" mt-3>
      <p role="status">
        {{ t('tools.mime-types.noExtension') }}
      </p>
      <div flex flex-wrap gap-2>
        <c-button v-for="ext in suggestions(parseExtension(filename), 'extension')" :key="ext" size="small" @click="filename = `.${ext}`">
          .{{ ext }}
        </c-button>
      </div>
    </div>
  </c-card>

  <details @toggle="toggleTable">
    <summary cursor-pointer>
      {{ t('tools.mime-types.catalog', [mimeEntries.length]) }}
    </summary>
    <n-table v-if="showTable" mt-3 class="mime-table">
      <thead>
        <tr>
          <th scope="col">
            {{ t('tools.mime-types.tableMimeType') }}
          </th>
          <th scope="col">
            {{ t('tools.mime-types.tableExtensions') }}
          </th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="[type, suffixes] in mimeEntries" :key="type">
          <td>{{ type }}</td>
          <td>{{ suffixes.map(ext => `.${ext}`).join(' ') }}</td>
        </tr>
      </tbody>
    </n-table>
  </details>
</template>

<style scoped>
.mime-table {
  table-layout: fixed;
  overflow-wrap: anywhere;
}

.suggestion {
  max-width: 100%;
  height: auto;
  padding-block: 6px;
  white-space: normal;
  overflow-wrap: anywhere;
}
</style>
