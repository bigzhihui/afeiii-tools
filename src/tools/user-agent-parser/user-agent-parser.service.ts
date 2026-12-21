import { UAParser } from 'ua-parser-js';

export function parseUserAgent(input: string) {
  const lines = input.trim().split(/[\r\n]+/).map(line => line.trim()).filter(Boolean);
  const header = /^user-agent\s*:\s*/i;
  const headers = lines.filter(line => header.test(line));
  if (lines.length > 1 && headers.length !== 1) {
    return { notice: 'multiple' };
  }
  const value = (headers[0] ?? lines[0] ?? '').replace(header, '');
  if (!value) {
    return { notice: 'empty' };
  }

  const result = UAParser(value);
  const { browser, device, engine, cpu, os } = result;
  const detected = [browser, device, engine, cpu, os].some(section => Object.values(section).some(Boolean));
  return {
    result: detected ? result : undefined,
    truncated: result.ua.length < value.length,
    notice: detected ? '' : 'unknown',
  };
}
