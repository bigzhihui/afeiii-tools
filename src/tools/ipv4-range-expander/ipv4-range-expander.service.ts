import { ipv4ToInt } from '../ipv4-address-converter/ipv4-address-converter.service';
import type { Ipv4RangeExpanderResult } from './ipv4-range-expander.types';

function toAddress(value: number) {
  return [value >>> 24, (value >>> 16) & 255, (value >>> 8) & 255, value & 255].join('.');
}

export function calculateCidr({ startIp, endIp }: { startIp: string; endIp: string }): Ipv4RangeExpanderResult | undefined {
  const start = ipv4ToInt({ ip: startIp });
  const end = ipv4ToInt({ ip: endIp });
  if (start === undefined || end === undefined || start > end) {
    return undefined;
  }

  // The shared leading bits define the smallest single covering block.
  const prefix = Math.clz32(start ^ end);
  const newSize = 2 ** (32 - prefix);
  const base = Math.floor(start / newSize) * newSize;
  const oldSize = end - start + 1;
  return {
    oldSize,
    newSize,
    newStart: toAddress(base),
    newEnd: toAddress(base + newSize - 1),
    newCidr: `${toAddress(base)}/${prefix}`,
    extra: newSize - oldSize,
  };
}
