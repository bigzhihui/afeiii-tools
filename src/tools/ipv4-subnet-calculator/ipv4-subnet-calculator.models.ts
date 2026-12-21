import { Netmask } from 'netmask';
import { ipv4ToInt, isValidIpv4 } from '../ipv4-address-converter/ipv4-address-converter.service';
import { withDefaultOnError } from '@/utils/defaults';

export function parseSubnet(value: string) {
  const [ip, mask = '32', extra] = value.split('/').map(part => part.trim());
  if (!isValidIpv4({ ip }) || extra !== undefined || (!/^(?:[0-9]|[12]\d|3[0-2])$/.test(mask) && !isValidIpv4({ ip: mask }))) {
    return undefined;
  }

  // netmask treats a dotted all-zero mask differently from a /0 prefix.
  const prefix = mask === '0.0.0.0' ? '0' : mask;
  return withDefaultOnError(() => new Netmask(`${ip}/${prefix}`), undefined);
}

export function hostCount(block: Netmask) {
  return block.bitmask >= 31 ? block.size : block.size - 2;
}

export function canMove(block: Netmask, direction: -1 | 1) {
  const start = ipv4ToInt({ ip: block.base });
  if (start === undefined) {
    return false;
  }
  return direction < 0 ? start > 0 : start + block.size < 2 ** 32;
}

export function getIPClass({ ip }: { ip: string }) {
  const [firstOctet] = ip.split('.').map(Number);

  if (firstOctet < 128) {
    return 'A';
  }
  if (firstOctet > 127 && firstOctet < 192) {
    return 'B';
  }
  if (firstOctet > 191 && firstOctet < 224) {
    return 'C';
  }
  if (firstOctet > 223 && firstOctet < 240) {
    return 'D';
  }
  if (firstOctet > 239 && firstOctet < 256) {
    return 'E';
  }

  return undefined;
}
