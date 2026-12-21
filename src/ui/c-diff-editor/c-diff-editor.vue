<script setup lang="ts">
import * as monaco from 'monaco-editor/esm/vs/editor/editor.api';
import EditorWorker from 'monaco-editor/esm/vs/editor/editor.worker?worker';
import 'monaco-editor/esm/vs/base/browser/ui/codicons/codicon/codicon.css';
import { useStyleStore } from '@/stores/style.store';

const props = defineProps<{
  originalText: string
  modifiedText: string
}>();

window.MonacoEnvironment ??= { getWorker: () => new EditorWorker() };
const editorContainer = ref<HTMLElement | null>(null);
let editor: monaco.editor.IStandaloneDiffEditor | null = null;

monaco.editor.defineTheme('it-tools-dark', {
  base: 'vs-dark',
  inherit: true,
  rules: [],
  colors: {
    'editor.background': '#00000000',
  },
});

monaco.editor.defineTheme('it-tools-light', {
  base: 'vs',
  inherit: true,
  rules: [],
  colors: {
    'editor.background': '#00000000',
  },
});

const styleStore = useStyleStore();

watch(
  () => styleStore.isDarkTheme,
  isDarkTheme => monaco.editor.setTheme(isDarkTheme ? 'it-tools-dark' : 'it-tools-light'),
  { immediate: true },
);

watch(() => props.originalText, value => editor?.getModel()?.original.setValue(value));
watch(() => props.modifiedText, value => editor?.getModel()?.modified.setValue(value));

useResizeObserver(editorContainer, () => editor?.layout());

onMounted(() => {
  if (!editorContainer.value) {
    return;
  }

  editor = monaco.editor.createDiffEditor(editorContainer.value, {
    readOnly: true,
    renderSideBySide: false,
    renderOverviewRuler: false,
    lineNumbersMinChars: 3,
    lineDecorationsWidth: 18,
    ignoreTrimWhitespace: false,
    renderWhitespace: 'all',
    minimap: { enabled: false },
    scrollBeyondLastLine: false,
    wordWrap: 'on',
  });
  editor.setModel({
    original: monaco.editor.createModel(props.originalText, 'plaintext'),
    modified: monaco.editor.createModel(props.modifiedText, 'plaintext'),
  });
});

onBeforeUnmount(() => {
  const models = editor?.getModel();
  editor?.dispose();
  editor = null;
  models?.original.dispose();
  models?.modified.dispose();
});
</script>

<template>
  <div ref="editorContainer" h-260px />
</template>
