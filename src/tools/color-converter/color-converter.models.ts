import { colord, extend, getFormat } from 'colord';
import cmykPlugin from 'colord/plugins/cmyk';
import hwbPlugin from 'colord/plugins/hwb';
import lchPlugin from 'colord/plugins/lch';
import namesPlugin from 'colord/plugins/names';

extend([cmykPlugin, hwbPlugin, namesPlugin, lchPlugin]);

export const examples = {
  hex: '#ff0000',
  rgb: 'rgb(255, 0, 0)',
  hsl: 'hsl(0, 100%, 50%)',
  hwb: 'hwb(0 0% 0%)',
  lch: 'lch(54.29% 106.84 40.85)',
  cmyk: 'device-cmyk(0% 100% 100% 0%)',
  name: 'red',
};

export type ColorField = keyof typeof examples | 'picker';

export function removeAlphaChannelWhenOpaque(hexColor: string) {
  return hexColor.replace(/^(#(?:[0-9a-f]{3}){1,2})ff$/i, '$1');
}

export function convertColor(field: ColorField, value: string) {
  const input = value.trim();
  if (!input || (field !== 'picker' && getFormat(input) !== field)) {
    return null;
  }
  const color = colord(input);
  if (!color.isValid()) {
    return null;
  }

  return {
    hex: color.toHex(),
    rgb: color.toRgbString(),
    hsl: color.toHslString(),
    hwb: color.toHwbString(),
    lch: color.toLchString(),
    cmyk: color.toCmykString(),
    name: color.toName() ?? '',
  };
}
