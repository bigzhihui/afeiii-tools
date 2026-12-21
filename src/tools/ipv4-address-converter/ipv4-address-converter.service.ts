export function isValidIpv4({ ip }: { ip: string }) {
  const parts = ip.trim().split('.');
  return parts.length === 4 && parts.every(part => /^(?:0|[1-9]\d{0,2})$/.test(part) && Number(part) <= 255);
}

export function ipv4ToInt({ ip }: { ip: string }) {
  if (!isValidIpv4({ ip })) {
    return undefined;
  }
  return ip.trim().split('.').reduce((value, octet) => value * 256 + Number(octet), 0);
}

export function formatIpv4(ip: string) {
  const value = ipv4ToInt({ ip });
  if (value === undefined) {
    return undefined;
  }

  const hex = value.toString(16).padStart(8, '0');
  const high = (value >>> 16).toString(16);
  const low = (value & 0xFFFF).toString(16);
  const suffix = `${hex.slice(0, 4)}:${hex.slice(4)}`;
  return {
    decimal: String(value),
    hexadecimal: hex.toUpperCase(),
    binary: value.toString(2).padStart(32, '0'),
    ipv6: `0000:0000:0000:0000:0000:ffff:${suffix}`,
    ipv6Short: `::ffff:${high}:${low}`,
  };
}
