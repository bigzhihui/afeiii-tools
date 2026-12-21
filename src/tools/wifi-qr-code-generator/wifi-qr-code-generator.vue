<script setup lang="ts">
import { type EAPMethod, EAPMethods, type EAPPhase2Method, EAPPhase2Methods, type WifiEncryption, useWifiQRCode } from './useQRCode';
import { useDownloadFileFromBase64 } from '@/composable/downloadBase64';

const { t } = useI18n();
const form = reactive({
  ssid: '',
  password: '',
  encryption: 'WPA' as WifiEncryption,
  isHiddenSSID: false,
  eapMethod: 'PEAP' as EAPMethod,
  eapPhase2Method: 'MSCHAPV2' as EAPPhase2Method,
  eapIdentity: '',
  eapAnonymous: false,
});
const showPassword = ref(false);
const color = reactive({ foreground: '#000000ff', background: '#ffffffff' });
const { qrcode, failed, sameColor } = useWifiQRCode(form, color);
const { download } = useDownloadFileFromBase64({ source: qrcode, filename: 'wifi.png' });
const notice = computed(() => {
  if (!form.ssid.trim()) {
    return 'needSsid';
  }
  if (form.encryption !== 'nopass' && !form.password) {
    return 'needPassword';
  }
  if (form.encryption === 'WPA2-EAP' && !form.eapAnonymous && !form.eapIdentity.trim()) {
    return 'needIdentity';
  }
  if (sameColor.value) {
    return 'sameColor';
  }
  return failed.value ? 'failed' : 'loading';
});
</script>

<template>
  <c-card>
    <div flex flex-col gap-3>
      <label>
        {{ t('tools.wifi-qrcode-generator.encryptionMethod') }}
        <select v-model="form.encryption" data-test-id="encryption" @change="showPassword = false">
          <option value="nopass">{{ t('tools.wifi-qrcode-generator.noPassword') }}</option>
          <option value="WPA">WPA/WPA2</option>
          <option value="WEP">WEP</option>
          <option value="WPA2-EAP">WPA2-EAP</option>
        </select>
      </label>
      <c-input-text
        v-model:value="form.ssid" test-id="ssid" raw-text clearable
        :label="t('tools.wifi-qrcode-generator.ssid')" :placeholder="t('tools.wifi-qrcode-generator.ssidPlaceholder')"
      />
      <n-checkbox v-model:checked="form.isHiddenSSID" data-test-id="hidden">
        {{ t('tools.wifi-qrcode-generator.hiddenSsid') }}
      </n-checkbox>
      <template v-if="form.encryption !== 'nopass'">
        <label>
          {{ t('tools.wifi-qrcode-generator.password') }}
          <input
            v-model="form.password" data-test-id="password" :type="showPassword ? 'text' : 'password'"
            autocomplete="off" autocapitalize="off" :spellcheck="false"
          >
        </label>
        <n-checkbox v-model:checked="showPassword">
          {{ t('tools.wifi-qrcode-generator.showPassword') }}
        </n-checkbox>
      </template>
      <template v-if="form.encryption === 'WPA2-EAP'">
        <div grid gap-3 sm:grid-cols-2>
          <label>
            {{ t('tools.wifi-qrcode-generator.eapMethod') }}
            <select v-model="form.eapMethod">
              <option v-for="method in EAPMethods" :key="method" :value="method">{{ method }}</option>
            </select>
          </label>
          <label>
            {{ t('tools.wifi-qrcode-generator.eapPhase2Method') }}
            <select v-model="form.eapPhase2Method">
              <option v-for="method in EAPPhase2Methods" :key="method" :value="method">
                {{ method === 'None' ? t('tools.wifi-qrcode-generator.none') : method }}
              </option>
            </select>
          </label>
        </div>
        <n-checkbox v-model:checked="form.eapAnonymous" data-test-id="anonymous">
          {{ t('tools.wifi-qrcode-generator.anonymous') }}
        </n-checkbox>
        <c-input-text
          v-if="!form.eapAnonymous" v-model:value="form.eapIdentity" test-id="identity" raw-text
          :label="t('tools.wifi-qrcode-generator.identity')" :placeholder="t('tools.wifi-qrcode-generator.identityPlaceholder')"
        />
      </template>
      <div grid grid-cols-2 gap-3>
        <div>
          {{ t('tools.wifi-qrcode-generator.foregroundColor') }}
          <n-color-picker v-model:value="color.foreground" :modes="['hex']" :aria-label="t('tools.wifi-qrcode-generator.foregroundColor')" />
        </div>
        <div>
          {{ t('tools.wifi-qrcode-generator.backgroundColor') }}
          <n-color-picker v-model:value="color.background" :modes="['hex']" :aria-label="t('tools.wifi-qrcode-generator.backgroundColor')" />
        </div>
      </div>
      <div flex flex-col items-center gap-3>
        <img v-if="qrcode" :alt="t('tools.wifi-qrcode-generator.preview')" :src="qrcode" width="200">
        <div v-else role="status">
          {{ t(`tools.wifi-qrcode-generator.${notice}`) }}
        </div>
        <div>{{ t('tools.wifi-qrcode-generator.privacy') }}</div>
        <c-button data-test-id="download" :disabled="!qrcode" :aria-disabled="!qrcode" @click="download()">
          {{ t('tools.wifi-qrcode-generator.downloadQrCode') }}
        </c-button>
      </div>
    </div>
  </c-card>
</template>

<style scoped>
input, select {
  display: block;
  box-sizing: border-box;
  width: 100%;
  min-width: 0;
  height: 36px;
  margin-top: 4px;
  padding: 0 8px;
  border: 1px solid #8886;
  border-radius: 4px;
  color: inherit;
  background: transparent;
  font: inherit;
}
option {
  color: CanvasText;
  background: Canvas;
}
</style>
