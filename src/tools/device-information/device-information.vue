<script setup lang="ts">
import { useDevicePixelRatio, useEventListener, useWindowSize } from '@vueuse/core';
import { useI18n } from 'vue-i18n';

const { t } = useI18n();
const { width, height } = useWindowSize();

const { pixelRatio } = useDevicePixelRatio();
function readScreen() {
  const { width, height, availWidth, availHeight, colorDepth, orientation } = window.screen;
  return { width, height, availWidth, availHeight, colorDepth, type: orientation?.type, angle: orientation?.angle };
}
const screen = ref(readScreen());
function refresh() {
  screen.value = readScreen();
}
useEventListener(window, 'resize', refresh);
useEventListener(window, 'focus', refresh);
if (window.screen.orientation) {
  useEventListener(window.screen.orientation, 'change', refresh);
}
watch(pixelRatio, refresh);

const sections = computed(() => [
  {
    name: t('tools.device-information.screen.title'),
    information: [
      {
        label: t('tools.device-information.screen.screenSize'),
        value: `${screen.value.width} × ${screen.value.height}`,
      },
      {
        label: t('tools.device-information.screen.available'),
        value: `${screen.value.availWidth} × ${screen.value.availHeight}`,
      },
      {
        label: t('tools.device-information.screen.orientation'),
        value: screen.value.type ? t(`tools.device-information.directions.${screen.value.type}`) : undefined,
      },
      {
        label: t('tools.device-information.screen.orientationAngle'),
        value: screen.value.angle == null ? undefined : `${screen.value.angle}°`,
      },
      {
        label: t('tools.device-information.screen.colorDepth'),
        value: t('tools.device-information.bits', { count: screen.value.colorDepth }),
      },
      {
        label: t('tools.device-information.screen.pixelRatio'),
        value: String(pixelRatio.value),
      },
      {
        label: t('tools.device-information.screen.windowSize'),
        value: `${width.value} × ${height.value}`,
      },
    ],
  },
  {
    name: t('tools.device-information.device.title'),
    information: [
      {
        label: t('tools.device-information.device.browserVendor'),
        value: navigator.vendor,
      },
      {
        label: t('tools.device-information.device.languages'),
        value: navigator.languages?.join(', '),
      },
      {
        label: t('tools.device-information.device.platform'),
        value: navigator.platform,
      },
      {
        label: t('tools.device-information.device.userAgent'),
        value: navigator.userAgent,
      },
    ],
  },
]);
</script>

<template>
  <c-card v-for="{ name, information } in sections" :key="name" min-w-0 w-full :title="name">
    <n-grid cols="1 400:2" x-gap="12" y-gap="12">
      <n-gi v-for="{ label, value } in information" :key="label" class="information">
        <div class="label">
          {{ label }}
        </div>

        <div class="value">
          <span v-if="value">
            {{ value }}
          </span>
          <div v-else class="undefined-value">
            {{ t('tools.device-information.unknown') }}
          </div>
        </div>
      </n-gi>
    </n-grid>
  </c-card>
</template>

<style lang="less" scoped>
.information {
  padding: 14px 16px;
  border-radius: 4px;
  background-color: #aaaaaa11;

  .label {
    font-size: 14px;
    opacity: 0.8;
    line-height: 1.35;
    margin-bottom: 5px;
  }
  .value {
    overflow-wrap: anywhere;
    font-size: 16px;
    font-weight: 400;
  }

  .undefined-value {
    opacity: 0.8;
  }
}
</style>
