import { describe, expect, it } from 'vitest';
import { convertColor, examples, removeAlphaChannelWhenOpaque } from './color-converter.models';

describe('color-converter models', () => {
  it('accepts all seven examples in their own fields', () => {
    for (const key of Object.keys(examples) as (keyof typeof examples)[]) {
      expect(convertColor(key, examples[key])?.hex).toBe('#ff0000');
    }
    expect(convertColor('name', ' olive ')?.hex).toBe('#808000');
  });

  it('keeps alpha and only offers an exact CSS name', () => {
    expect(convertColor('hex', '#ff000080')).toMatchObject({ rgb: 'rgba(255, 0, 0, 0.5)', name: '' });
    expect(convertColor('picker', '#123456')?.name).toBe('');
    expect(convertColor('rgb', 'rgb(255, 0, 0)')?.name).toBe('red');
    expect(convertColor('name', 'transparent')?.hex).toBe('#00000000');
  });

  it('clears results for empty, invalid and mismatched inputs', () => {
    expect(convertColor('name', '')).toBeNull();
    expect(convertColor('hex', '#nothex')).toBeNull();
    expect(convertColor('rgb', '#ff0000')).toBeNull();
  });

  describe('removeAlphaChannelWhenOpaque', () => {
    it('remove alpha channel of an hex color when it is opaque (alpha = 1)', () => {
      expect(removeAlphaChannelWhenOpaque('#000000ff')).toBe('#000000');
      expect(removeAlphaChannelWhenOpaque('#ffffffFF')).toBe('#ffffff');
      expect(removeAlphaChannelWhenOpaque('#000000FE')).toBe('#000000FE');
      expect(removeAlphaChannelWhenOpaque('#00000000')).toBe('#00000000');
    });
  });
});
