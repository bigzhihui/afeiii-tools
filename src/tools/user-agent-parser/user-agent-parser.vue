<script setup lang="ts">
import { Adjustments, Browser, Cpu, Devices, Engine } from '@vicons/tabler';
import { useI18n } from 'vue-i18n';
import UserAgentResultCards from './user-agent-result-cards.vue';
import type { UserAgentResultSection } from './user-agent-parser.types';
import { parseUserAgent } from './user-agent-parser.service';

const { t, te } = useI18n();
const current = navigator.userAgent;
const ua = ref(current);
const parsed = computed(() => parseUserAgent(ua.value));

function deviceType(type?: string) {
  const key = `tools.user-agent-parser.devices.${type}`;
  return type && te(key) ? t(key) : type;
}

const sections = computed<UserAgentResultSection[]>(() => [
  {
    heading: t('tools.user-agent-parser.sections.browser'),
    icon: Browser,
    content: [
      {
        label: t('tools.user-agent-parser.labels.name'),
        getValue: block => block?.browser.name,
      },
      {
        label: t('tools.user-agent-parser.labels.version'),
        getValue: block => block?.browser.version,
      },
    ],
  },
  {
    heading: t('tools.user-agent-parser.sections.engine'),
    icon: Engine,
    content: [
      {
        label: t('tools.user-agent-parser.labels.name'),
        getValue: block => block?.engine.name,
      },
      {
        label: t('tools.user-agent-parser.labels.version'),
        getValue: block => block?.engine.version,
      },
    ],
  },
  {
    heading: t('tools.user-agent-parser.sections.os'),
    icon: Adjustments,
    content: [
      {
        label: t('tools.user-agent-parser.labels.name'),
        getValue: block => block?.os.name,
      },
      {
        label: t('tools.user-agent-parser.labels.version'),
        getValue: block => block?.os.version,
      },
    ],
  },
  {
    heading: t('tools.user-agent-parser.sections.device'),
    icon: Devices,
    content: [
      {
        label: t('tools.user-agent-parser.labels.model'),
        getValue: block => block?.device.model,
      },
      {
        label: t('tools.user-agent-parser.labels.type'),
        getValue: block => deviceType(block?.device.type),
      },
      {
        label: t('tools.user-agent-parser.labels.vendor'),
        getValue: block => block?.device.vendor,
      },
    ],
  },
  {
    heading: t('tools.user-agent-parser.sections.cpu'),
    icon: Cpu,
    content: [
      {
        label: t('tools.user-agent-parser.labels.architecture'),
        getValue: block => block?.cpu.architecture,
      },
    ],
  },
]);
</script>

<template>
  <div>
    <c-input-text
      v-model:value="ua"
      :label="t('tools.user-agent-parser.inputLabel')"

      :placeholder="t('tools.user-agent-parser.inputPlaceholder')"

      rows="4"

      multiline raw-text monospace clearable mb-3
    />

    <c-button mb-3 @click="ua = current">
      {{ t('tools.user-agent-parser.restore') }}
    </c-button>
    <div role="status">
      <p v-if="parsed.truncated">
        {{ t('tools.user-agent-parser.truncated') }}
      </p>
      <p v-if="parsed.notice">
        {{ t(`tools.user-agent-parser.${parsed.notice}`) }}
      </p>
    </div>
    <UserAgentResultCards v-if="parsed.result" :user-agent-info="parsed.result" :sections="sections" />
  </div>
</template>
