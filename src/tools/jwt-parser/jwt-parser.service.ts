import _ from 'lodash';
import { ALGORITHM_DESCRIPTIONS, CLAIM_DESCRIPTIONS } from './jwt-parser.constants';
import { base64ToText, isValidBase64 } from '@/utils/base64';
import { parseJson, stringifyJson } from '@/utils/json-integers';

function readObject(segment: string): Record<string, unknown> {
  const json = base64ToText(segment, { makeUrlSafe: true });
  // Validate strict JSON before recovering large decimal integers with the shared parser.
  const value = JSON.parse(json);
  if (!_.isPlainObject(value)) {
    throw new TypeError('Expected a JSON object');
  }
  return /\d{16}/.test(json) ? parseJson(json) as Record<string, unknown> : value;
}

export function decodeJwt({ jwt }: { jwt: string }) {
  const token = jwt.trim().replace(/^Bearer\s+/i, '');
  const parts = token.split('.');
  if (parts.length !== 3 || parts.some(part => /[^\w-]/.test(part))) {
    throw new Error('Expected three Base64URL segments');
  }
  const header = readObject(parts[0]);
  const payload = readObject(parts[1]);
  // This checks the compact representation only. No signature verification takes place.
  if (typeof header.alg !== 'string' || !header.alg.trim()
    || (header.alg === 'none') !== (parts[2] === '') || !isValidBase64(parts[2], { makeUrlSafe: true })) {
    throw new Error('Unexpected algorithm or signature format');
  }
  return {
    header: Object.entries(header).map(([key, value]) => parseClaim(key, value, true)),
    payload: Object.entries(payload).map(([key, value]) => parseClaim(key, value, false)),
  };
}

function parseClaim(claim: string, value: unknown, header: boolean) {
  const isTime = !header && ['exp', 'nbf', 'iat'].includes(claim);
  const date = isTime && typeof value === 'number' ? new Date(value * 1000) : undefined;
  let friendlyValue: string | undefined;
  if (date && Number.isFinite(date.getTime())) {
    friendlyValue = date.toISOString().replace('T', ' ').replace(/(?:\.000)?Z$/, ' UTC');
  }
  if (header && claim === 'alg' && typeof value === 'string' && Object.prototype.hasOwnProperty.call(ALGORITHM_DESCRIPTIONS, value)) {
    friendlyValue = ALGORITHM_DESCRIPTIONS[value];
  }

  return {
    claim,
    claimDescription: Object.prototype.hasOwnProperty.call(CLAIM_DESCRIPTIONS, claim) ? CLAIM_DESCRIPTIONS[claim] : undefined,
    value: typeof value === 'string' && value ? value : stringifyJson(value, 2),
    friendlyValue,
    invalidTime: isTime && !friendlyValue,
  };
}
