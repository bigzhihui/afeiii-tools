import { readDecimal } from '@/utils/decimal-input';

interface Placeholder {
  width: string
  height: string
  fontSize: string
  bgColor: string
  fgColor: string
  customText: string
  useExactSize: boolean
}

export function createPlaceholder(input: Placeholder) {
  const [width, height, size] = [input.width, input.height, input.fontSize].map(readDecimal);
  if (!width || !height || !size || width < 0 || height < 0 || size < 0) {
    return { svg: '', error: 'invalidSize' };
  }
  if (![input.bgColor, input.fgColor].every(color => /^#[a-f0-9]{6}(?:[a-f0-9]{2})?$/i.test(color))) {
    return { svg: '', error: 'invalidColor' };
  }
  const label = input.customText.trim() ? input.customText : `${width}x${height}`;
  if (Array.from(label).some((char) => {
    const code = char.codePointAt(0)!;
    return (code < 32 && ![9, 10, 13].includes(code)) || (code >= 0xD800 && code <= 0xDFFF) || code === 0xFFFE || code === 0xFFFF;
  })) {
    return { svg: '', error: 'invalidText' };
  }

  const text = label.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const dimensions = input.useExactSize ? ` width="${width}" height="${height}"` : '';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}"${dimensions}>
  <rect width="${width}" height="${height}" fill="${input.bgColor}"/>
  <text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" font-family="monospace" font-size="${size}" fill="${input.fgColor}" xml:space="preserve">${text}</text>
</svg>`;
  return { svg, error: '' };
}
