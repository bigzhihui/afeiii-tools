<script setup lang="ts">
import { useEventListener } from '@vueuse/core';
import InputCopyable from '@/components/InputCopyable.vue';

const { t } = useI18n();
const pad = ref<HTMLInputElement>();
const event = ref<{ key: string; code: string; keycode: string; location: string; modifiers: string }>();

function clearPad() {
  if (pad.value) {
    pad.value.value = '';
  }
}

useEventListener(document, 'keydown', (e) => {
  // Navigation, copying results and typing in the site search must not overwrite the sample.
  if (e.target !== document.body && e.target !== pad.value) {
    return;
  }
  if (e.key === 'Tab' && e.target === pad.value) {
    return;
  }
  event.value = {
    key: e.key,
    code: e.code,
    keycode: String(e.keyCode),
    location: String(e.location),
    modifiers: [e.metaKey && 'Meta', e.shiftKey && 'Shift', e.ctrlKey && 'Ctrl', e.altKey && 'Alt'].filter(Boolean).join(' + '),
  };
});
</script>

<template>
  <div flex flex-col gap-3>
    <label>
      {{ t('tools.keycode-info.pressKeyHint') }}
      <input
        ref="pad" data-test-id="pad" type="text" autocomplete="off" autocapitalize="off" :spellcheck="false"
        :placeholder="t('tools.keycode-info.placeholder')" @input="clearPad"
      >
    </label>
    <template v-if="event">
      <div text-center text-2xl role="status">
        {{ event.key === ' ' ? t('tools.keycode-info.space') : event.key }}
      </div>
      <template v-for="(value, field) in event" :key="field">
        <InputCopyable
          v-if="value" :value="value" :test-id="field" readonly
          :label="t(`tools.keycode-info.${field}`) + (value === ' ' ? t('tools.keycode-info.space') : '')"
        />
        <div v-else>
          {{ t(`tools.keycode-info.${field}`) }} — {{ t('tools.keycode-info.none') }}
        </div>
      </template>
    </template>
  </div>
</template>

<style scoped>
input {
  display: block;
  margin-top: 8px;
  box-sizing: border-box;
  width: 100%;
  padding: 12px;
  color: inherit;
  background: transparent;
  border: 1px solid #8888;
  border-radius: 6px;
  font: inherit;
}
</style>
