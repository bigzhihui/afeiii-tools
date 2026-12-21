<script setup lang="ts">
import { convertRun } from './docker-run-to-docker-compose-converter.service';
import { useDownloadFileFromBase64 } from '@/composable/downloadBase64';
import { textToBase64 } from '@/utils/base64';
import TextareaCopyable from '@/components/TextareaCopyable.vue';

const dockerRun = ref('docker run --name docs -p 8080:80 nginx:alpine');
const result = computed(() => convertRun(dockerRun.value));
const source = computed(() => result.value.yaml ? `data:application/yaml;base64,${textToBase64(result.value.yaml)}` : '');
const { download } = useDownloadFileFromBase64({ source, filename: 'docker-compose.yml' });
</script>

<template>
  <div flex flex-col gap-4>
    <c-input-text
      v-model:value="dockerRun" test-id="command" raw-text clearable multiline monospace rows="4"
      :label="$t('tools.docker-run-to-docker-compose-converter.inputLabel')"
      :placeholder="$t('tools.docker-run-to-docker-compose-converter.inputPlaceholder')"
    />
    <div v-if="!result.yaml" role="status">
      {{ $t('tools.docker-run-to-docker-compose-converter.invalid') }}
    </div>
    <div v-if="result.warnings.length" role="status">
      {{ $t('tools.docker-run-to-docker-compose-converter.warning') }} {{ result.warnings.join(', ') }}
    </div>
    <TextareaCopyable v-if="result.yaml" :value="result.yaml" language="yaml" />
    <div flex justify-center>
      <c-button data-test-id="download" :disabled="!result.yaml" :aria-disabled="!result.yaml" @click="download()">
        {{ $t('tools.docker-run-to-docker-compose-converter.downloadButton') }}
      </c-button>
    </div>
  </div>
</template>
