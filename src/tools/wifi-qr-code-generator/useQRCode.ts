import { computed } from 'vue';
import { useQRCode } from '../qr-code-generator/useQRCode';

export const wifiEncryptions = ['WEP', 'WPA', 'nopass', 'WPA2-EAP'] as const;
export type WifiEncryption = typeof wifiEncryptions[number];

// @see https://en.wikipedia.org/wiki/Extensible_Authentication_Protocol
// for a list of available EAP methods. There are a lot (40!) of them.
export const EAPMethods = [
  'MD5',
  'POTP',
  'GTC',
  'TLS',
  'IKEv2',
  'SIM',
  'AKA',
  'AKA\'',
  'TTLS',
  'PWD',
  'LEAP',
  'PSK',
  'FAST',
  'TEAP',
  'EKE',
  'NOOB',
  'PEAP',
] as const;
export type EAPMethod = typeof EAPMethods[number];

export const EAPPhase2Methods = [
  'None',
  'MSCHAPV2',
] as const;
export type EAPPhase2Method = typeof EAPPhase2Methods[number];

interface GetQrCodeTextOptions {
  ssid: string
  password: string
  encryption: WifiEncryption
  eapMethod: EAPMethod
  isHiddenSSID: boolean
  eapAnonymous: boolean
  eapIdentity: string
  eapPhase2Method: EAPPhase2Method
}

function escapeString(str: string) {
  // replaces \, ;, ,, " and : with the same character preceded by a backslash
  return str.replace(/([\\;,:"])/g, '\\$1');
}

// https://github.com/zxing/zxing/wiki/Barcode-Contents#wi-fi-network-config-android-ios-11
export function getQrCodeText(options: GetQrCodeTextOptions) {
  const { ssid, password, encryption, eapMethod, isHiddenSSID, eapAnonymous, eapIdentity, eapPhase2Method } = options;
  if (!ssid.trim() || (encryption !== 'nopass' && !password)) {
    return '';
  }

  const fields = [`S:${escapeString(ssid)}`, `T:${encryption}`];
  if (encryption !== 'nopass') {
    fields.push(`P:${escapeString(password)}`);
  }
  if (encryption === 'WPA2-EAP') {
    if (!eapMethod || (!eapAnonymous && !eapIdentity.trim())) {
      return '';
    }
    fields.push(`E:${eapMethod}`, eapAnonymous ? 'A:anon' : `I:${escapeString(eapIdentity)}`);
    if (eapPhase2Method !== 'None') {
      fields.push(`PH2:${eapPhase2Method}`);
    }
  }
  if (isHiddenSSID) {
    fields.push('H:true');
  }
  return `WIFI:${fields.join(';')};;`;
}

export function useWifiQRCode(form: GetQrCodeTextOptions, color: { foreground: string; background: string }) {
  const sameColor = computed(() => color.foreground.toLowerCase() === color.background.toLowerCase());
  const text = computed(() => sameColor.value ? '' : getQrCodeText(form));
  const { qrcode, failed } = useQRCode({
    text,
    color: { foreground: computed(() => color.foreground), background: computed(() => color.background) },
    options: { width: 1024 },
  });
  return { qrcode, failed, sameColor };
}
