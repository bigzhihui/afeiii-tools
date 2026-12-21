import { expect, it } from 'vitest';
import { type Scale, convertTemperature, scales } from './temperature-converter.models';

it('rounds near whole degrees instead of flooring and supports every source scale', () => {
  expect(convertTemperature('celsius', '0').values.fahrenheit).toBe('32');
  expect(convertTemperature('fahrenheit', '32').values.celsius).toBe('0');
  expect(convertTemperature('celsius', '-40').values.fahrenheit).toBe('-40');
  expect(convertTemperature('kelvin', '0').values.fahrenheit).toBe('-459.67');
  const sample = convertTemperature('celsius', '100').values;
  for (const key of Object.keys(scales) as Scale[]) {
    expect(Number(convertTemperature(key, sample[key]!).values.celsius)).toBeCloseTo(100, 6);
    expect(convertTemperature(key, String(scales[key].fromKelvin(0))).error).toBe('');
  }
});

it('clears all dependent fields on empty, invalid or physically impossible input', () => {
  expect(convertTemperature('kelvin', '').values).toEqual({ kelvin: '' });
  expect(convertTemperature('celsius', '-273.16').error).toBe('belowZero');
  expect(convertTemperature('delisle', '600').error).toBe('belowZero');
  expect(convertTemperature('fahrenheit', '-').error).toBe('invalid');
  expect(convertTemperature('kelvin', '1e308').error).toBe('invalid');
});
