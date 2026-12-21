import { readDecimal } from '@/utils/decimal-input';

export const convertCelsiusToKelvin = (temperature: number) => temperature + 273.15;
export const convertKelvinToCelsius = (temperature: number) => temperature - 273.15;

export const convertFahrenheitToKelvin = (temperature: number) => (temperature + 459.67) * (5 / 9);
export const convertKelvinToFahrenheit = (temperature: number) => temperature * (9 / 5) - 459.67;

export const convertRankineToKelvin = (temperature: number) => temperature * (5 / 9);
export const convertKelvinToRankine = (temperature: number) => temperature * (9 / 5);

export const convertDelisleToKelvin = (temperature: number) => 373.15 - (2 / 3) * temperature;
export const convertKelvinToDelisle = (temperature: number) => (3 / 2) * (373.15 - temperature);

export const convertNewtonToKelvin = (temperature: number) => temperature * (100 / 33) + 273.15;
export const convertKelvinToNewton = (temperature: number) => (temperature - 273.15) * (33 / 100);

export const convertReaumurToKelvin = (temperature: number) => temperature * (5 / 4) + 273.15;
export const convertKelvinToReaumur = (temperature: number) => (temperature - 273.15) * (4 / 5);

export const convertRomerToKelvin = (temperature: number) => (temperature - 7.5) * (40 / 21) + 273.15;
export const convertKelvinToRomer = (temperature: number) => (temperature - 273.15) * (21 / 40) + 7.5;

const identity = (value: number) => value;
export const scales = {
  kelvin: { unit: 'K', toKelvin: identity, fromKelvin: identity },
  celsius: { unit: '°C', toKelvin: convertCelsiusToKelvin, fromKelvin: convertKelvinToCelsius },
  fahrenheit: { unit: '°F', toKelvin: convertFahrenheitToKelvin, fromKelvin: convertKelvinToFahrenheit },
  rankine: { unit: '°R', toKelvin: convertRankineToKelvin, fromKelvin: convertKelvinToRankine },
  delisle: { unit: '°De', toKelvin: convertDelisleToKelvin, fromKelvin: convertKelvinToDelisle },
  newton: { unit: '°N', toKelvin: convertNewtonToKelvin, fromKelvin: convertKelvinToNewton },
  reaumur: { unit: '°Ré', toKelvin: convertReaumurToKelvin, fromKelvin: convertKelvinToReaumur },
  romer: { unit: '°Rø', toKelvin: convertRomerToKelvin, fromKelvin: convertKelvinToRomer },
};

export type Scale = keyof typeof scales;

export function convertTemperature(source: Scale, text: string) {
  const values: Partial<Record<Scale, string>> = { [source]: text };
  if (!text.trim()) {
    return { values, error: '' };
  }
  const number = readDecimal(text);
  if (number === null) {
    return { values, error: 'invalid' };
  }
  const scale = scales[source];
  const kelvin = number === scale.fromKelvin(0) ? 0 : scale.toKelvin(number);
  if (kelvin < 0) {
    return { values, error: 'belowZero' };
  }
  for (const key of Object.keys(scales) as Scale[]) {
    if (key === source) {
      continue;
    }
    const result = scales[key].fromKelvin(kelvin);
    if (!Number.isFinite(result)) {
      return { values: { [source]: text } as Partial<Record<Scale, string>>, error: 'invalid' };
    }
    values[key] = String(Number(result.toFixed(8)));
  }
  return { values, error: '' };
}
