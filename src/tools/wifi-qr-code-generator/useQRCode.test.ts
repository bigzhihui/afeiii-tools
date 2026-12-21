import { nextTick, reactive } from 'vue';
import { expect, it, vi } from 'vitest';
import { getQrCodeText, useWifiQRCode } from './useQRCode';

const input = {
  ssid: 'Demo;Guest',
  password: 'Demo:Room,42',
  encryption: 'WPA',
  isHiddenSSID: true,
  eapMethod: 'PEAP',
  eapPhase2Method: 'MSCHAPV2',
  eapIdentity: '',
  eapAnonymous: false,
} as const;

vi.mock('qrcode', () => ({ default: { toDataURL: async (text: string) => text } }));

it('escapes reserved characters and terminates hidden and open network payloads', () => {
  expect(getQrCodeText(input)).toBe('WIFI:S:Demo\\;Guest;T:WPA;P:Demo\\:Room\\,42;H:true;;');
  expect(getQrCodeText({ ...input, encryption: 'nopass' })).toBe('WIFI:S:Demo\\;Guest;T:nopass;H:true;;');
  expect(getQrCodeText({ ...input, ssid: '中文"\\', isHiddenSSID: false })).toBe('WIFI:S:中文\\"\\\\;T:WPA;P:Demo\\:Room\\,42;;');
  expect(getQrCodeText({ ...input, password: '' })).toBe('');
});

it('never includes a previous EAP identity for anonymous or personal mode', () => {
  const eap = { ...input, encryption: 'WPA2-EAP' } as const;
  expect(getQrCodeText(eap)).toBe('');
  expect(getQrCodeText({ ...eap, eapIdentity: 'test:1' })).toContain('E:PEAP;I:test\\:1;PH2:MSCHAPV2;H:true;;');
  expect(getQrCodeText({ ...eap, eapAnonymous: true, eapIdentity: 'old', eapPhase2Method: 'None' })).toContain('E:PEAP;A:anon;H:true;;');
  expect(getQrCodeText({ ...input, eapIdentity: 'old' })).not.toContain('old');
});

it('clears the previous image on missing credentials or identical colors', async () => {
  const form = reactive({ ...input, password: 'test-password', ssid: 'demo' });
  const color = reactive({ foreground: '#000000ff', background: '#ffffffff' });
  const { qrcode } = useWifiQRCode(form, color);
  await nextTick();
  expect(qrcode.value).toContain('test-password');
  form.password = '';
  await nextTick();
  expect(qrcode.value).toBe('');
  form.password = 'replacement';
  await nextTick();
  expect(qrcode.value).toContain('replacement');
  color.background = color.foreground;
  await nextTick();
  expect(qrcode.value).toBe('');
});
