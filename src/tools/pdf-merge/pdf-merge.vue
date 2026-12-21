<script setup lang="ts">
import { ArrowDown, ArrowUp, Trash } from '@vicons/tabler';
import { mergePdfs } from './pdf-merge.service';
import PdfExample from '@/components/PdfExample.vue';
import { downloadPdf, inspectPdf } from '@/utils/pdf';

const { t } = useI18n();

interface Entry {
  id: number
  reading: boolean
  name: string
  size: number
  bytes: ArrayBuffer
  pageCount: number
  error: 'encrypted' | 'invalid' | null
}

const entries = ref<Entry[]>([]);
const merging = ref(false);
const mergeFailed = ref(false);
let nextId = 0;
let revision = 0;

const validEntries = computed(() => entries.value.filter(entry => !entry.reading && entry.error === null));
const totalPages = computed(() => validEntries.value.reduce((sum, entry) => sum + entry.pageCount, 0));
const reading = computed(() => entries.value.some(entry => entry.reading));
const incomplete = computed(() => validEntries.value.length !== entries.value.length);
const canMerge = computed(() => !incomplete.value && validEntries.value.length >= 2 && !merging.value);

async function addFiles(files: File[]) {
  mergeFailed.value = false;
  revision++;
  // Reserve positions immediately, even if a later selection finishes reading first.
  const batch = files.map(file => reactive<Entry>({
    id: nextId++,
    name: file.name,
    size: file.size,
    reading: true,
    bytes: new ArrayBuffer(0),
    pageCount: 0,
    error: null,
  }));
  entries.value.push(...batch);

  for (const [i, entry] of batch.entries()) {
    if (!entries.value.includes(entry)) {
      continue;
    }
    try {
      const bytes = await files[i].arrayBuffer();
      const result = await inspectPdf(bytes);
      if (result.ok) {
        entry.bytes = bytes;
        entry.pageCount = result.pageCount;
      }
      else {
        entry.error = result.reason;
      }
    }
    catch {
      entry.error = 'invalid';
    }
    finally {
      entry.reading = false;
    }
  }
}

function move(index: number, offset: -1 | 1) {
  const target = index + offset;

  if (target < 0 || target >= entries.value.length) {
    return;
  }

  revision++;
  const reordered = [...entries.value];
  [reordered[index], reordered[target]] = [reordered[target], reordered[index]];
  entries.value = reordered;
}

function remove(index: number) {
  revision++;
  entries.value = entries.value.filter((_, i) => i !== index);
}

function clear() {
  revision++;
  entries.value = [];
  mergeFailed.value = false;
}

onBeforeUnmount(clear);

async function merge() {
  if (!canMerge.value) {
    return;
  }
  const version = revision;
  merging.value = true;
  mergeFailed.value = false;

  try {
    const merged = await mergePdfs(validEntries.value.map(entry => entry.bytes));
    if (revision === version) {
      downloadPdf(merged, 'merged.pdf');
    }
  }
  catch {
    mergeFailed.value = revision === version;
  }
  finally {
    merging.value = false;
  }
}

function formatSize(bytes: number) {
  if (bytes < 1024) {
    return `${bytes} B`;
  }

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }

  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}
</script>

<template>
  <div min-w-0 w-full>
    <c-card>
      <c-file-upload
        multiple
        accept="application/pdf,.pdf"
        :title="t('tools.pdf-merge.uploadHint')"
        @files-upload="addFiles"
      />

      <PdfExample v-if="entries.length === 0" kind="merge" @sample="addFiles" />
      <p class="privacy">
        {{ t('tools.pdf-merge.privacy') }}
      </p>
    </c-card>

    <c-card v-if="entries.length > 0" mt-3>
      <div mb-2 flex items-center justify-between>
        <span data-test-id="pdf-merge-total">{{ t('tools.pdf-merge.totalPages', totalPages) }}</span>
        <c-button size="small" variant="text" data-test-id="clear" @click="clear">
          {{ t('tools.pdf-merge.clear') }}
        </c-button>
      </div>

      <ol class="file-list">
        <li v-for="(entry, index) in entries" :key="entry.id" data-test-id="pdf-merge-item">
          <div class="file-info">
            <span class="file-name" :title="entry.name">{{ entry.name }}</span>
            <span v-if="entry.reading" role="status">{{ t('tools.pdf-merge.loading') }}</span>
            <span v-else-if="entry.error" class="file-error">{{ t(`tools.pdf-merge.${entry.error}`) }}</span>
            <span v-else class="file-meta">{{ t('tools.pdf-merge.pages', entry.pageCount) }} · {{ formatSize(entry.size) }}</span>
          </div>

          <div class="file-actions">
            <c-button
              circle
              variant="text"
              size="small"
              :disabled="index === 0"
              :aria-disabled="index === 0"
              :title="t('tools.pdf-merge.moveUp')"
              :aria-label="t('tools.pdf-merge.moveUp')"
              data-test-id="pdf-merge-up"
              @click="move(index, -1)"
            >
              <n-icon :component="ArrowUp" />
            </c-button>
            <c-button
              circle
              variant="text"
              size="small"
              :disabled="index === entries.length - 1"
              :aria-disabled="index === entries.length - 1"
              :title="t('tools.pdf-merge.moveDown')"
              :aria-label="t('tools.pdf-merge.moveDown')"
              data-test-id="pdf-merge-down"
              @click="move(index, 1)"
            >
              <n-icon :component="ArrowDown" />
            </c-button>
            <c-button
              circle
              variant="text"
              size="small"
              :title="t('tools.pdf-merge.remove')"
              :aria-label="t('tools.pdf-merge.remove')"
              data-test-id="pdf-merge-remove"
              @click="remove(index)"
            >
              <n-icon :component="Trash" />
            </c-button>
          </div>
        </li>
      </ol>

      <div v-if="!reading && incomplete" role="status" mt-3>
        {{ t('tools.pdf-merge.incomplete') }}
      </div>
      <c-button
        mt-3
        w-full
        type="primary"
        :disabled="!canMerge"
        :aria-disabled="!canMerge"
        data-test-id="pdf-merge-button"
        @click="merge"
      >
        {{ merging ? t('tools.pdf-merge.merging') : t('tools.pdf-merge.merge') }}
      </c-button>

      <p v-if="!incomplete && validEntries.length < 2" class="hint">
        {{ t('tools.pdf-merge.needTwo') }}
      </p>

      <c-alert v-if="mergeFailed" mt-3 type="error">
        {{ t('tools.pdf-merge.mergeFailed') }}
      </c-alert>
    </c-card>
  </div>
</template>

<style lang="less" scoped>
.privacy,
.hint {
  margin: 12px 0 0;
  font-size: 13px;
  opacity: 0.7;
  text-align: center;
}

.file-list {
  margin: 0;
  padding: 0;
  list-style: none;
}

.file-list li {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 8px 0;
  border-bottom: 1px solid rgba(128, 128, 128, 0.15);
}

.file-list li:last-child {
  border-bottom: none;
}

.file-info {
  overflow-wrap: anywhere;
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.file-name {
  overflow: hidden;
  overflow-wrap: anywhere;
}

.file-meta {
  font-size: 12px;
  opacity: 0.65;
}

.file-error {
  font-size: 12px;
  color: #d03050;
}

.file-actions {
  display: flex;
  flex-shrink: 0;
  gap: 2px;
}
</style>
