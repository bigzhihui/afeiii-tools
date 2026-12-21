import { expect, it } from 'vitest';
import { createPlaceholder } from './svg-placeholder-generator.service';

const form = {
  width: '600',
  height: '350',
  fontSize: '26',
  bgColor: '#cccccc',
  fgColor: '#333333FF',
  customText: '封面 A&B <Demo> 🌱',
  useExactSize: true,
};

it('treats the label as literal XML text and keeps the viewBox when responsive', () => {
  const parse = (svg: string) => new DOMParser().parseFromString(svg, 'image/svg+xml').documentElement;
  const root = parse(createPlaceholder(form).svg);
  expect(root.getAttribute('width')).toBe('600');
  expect(root.querySelector('text')?.textContent).toBe(form.customText);
  expect(root.children).toHaveLength(2);
  const fluid = parse(createPlaceholder({ ...form, useExactSize: false, customText: '' }).svg);
  expect(fluid.hasAttribute('width')).toBe(false);
  expect(fluid.getAttribute('viewBox')).toBe('0 0 600 350');
  expect(fluid.querySelector('text')?.textContent).toBe('600x350');
});

it('does not offer invalid files', () => {
  for (const change of [{ width: '0' }, { height: '' }, { fontSize: '-1' }, { bgColor: 'x' }, { customText: '\u0000' }]) {
    expect(createPlaceholder({ ...form, ...change }).svg).toBe('');
  }
});
