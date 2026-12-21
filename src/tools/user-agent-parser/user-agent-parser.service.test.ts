import { expect, it } from 'vitest';
import { parseUserAgent } from './user-agent-parser.service';

it('isolates the User-Agent field and detects partial devices', () => {
  const header = 'User-Agent: Mozilla/5.0 (iPhone; CPU iPhone OS 16_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.4 Mobile/15E148 Safari/604.1';
  const { result } = parseUserAgent(`Accept: text/plain\r\n${header}`);
  expect(result?.browser).toMatchObject({ name: 'Mobile Safari', version: '16.4' });
  expect(result?.os.name).toBe('iOS');
  expect(result?.device.type).toBe('mobile');
  expect(result?.cpu.architecture).toBeUndefined();
  expect(parseUserAgent(`${header}\n${header}`).notice).toBe('multiple');
  expect(parseUserAgent(`${header}${'x'.repeat(400)}`).truncated).toBe(true);
});

it('never substitutes the current browser for an empty or unrecognized header', () => {
  expect(parseUserAgent('user-agent: ').notice).toBe('empty');
  expect(parseUserAgent('bogus-text').notice).toBe('unknown');
  expect(parseUserAgent('x\ny').result).toBeUndefined();
});
