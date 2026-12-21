import { expect, it } from 'vitest';
import { renderArt } from './ascii-text-drawer.service';

it('keeps FIGlet whitespace and handles unsupported text and narrow columns', () => {
  const art = renderArt('API', 'Standard', '80');
  expect(art.output).toContain('\n');
  expect(art.output).toMatch(/^ +/);
  expect(renderArt('API', 'Standard', '0').output).toBe(art.output);
  expect(renderArt('API', 'Standard', '1').notice).toBe('renderError');
  expect(renderArt('API', 'Standard', '1.5').notice).toBe('invalidWidth');
  expect(renderArt('API🌱', 'Standard', '80').notice).toBe('partial');
  expect(renderArt('示例', 'Standard', '80').notice).toBe('unsupported');
  expect(renderArt(' ', 'Standard', '80').output).toBe('');
});
