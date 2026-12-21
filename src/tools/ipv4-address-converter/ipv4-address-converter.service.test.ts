import { describe, expect, it } from 'vitest';
import { formatIpv4, ipv4ToInt, isValidIpv4 } from './ipv4-address-converter.service';

describe('ipv4-address-converter', () => {
  it('preserves four octets and compresses the IPv6 mapping', () => {
    expect(formatIpv4(' 10.0.0.1 ')).toEqual({
      decimal: '167772161',
      hexadecimal: '0A000001',
      binary: '00001010000000000000000000000001',
      ipv6: '0000:0000:0000:0000:0000:ffff:0a00:0001',
      ipv6Short: '::ffff:a00:1',
    });
    expect(formatIpv4('0.0.0.0')?.ipv6Short).toBe('::ffff:0:0');
    expect(formatIpv4('255.255.255.255')?.hexadecimal).toBe('FFFFFFFF');
  });

  it('distinguishes invalid input from the zero address', () => {
    for (const ip of ['001.2.3.4', '10.0.0.1/8', '10..1.0', '', '10.0.0.256']) {
      expect(ipv4ToInt({ ip })).toBeUndefined();
      expect(formatIpv4(ip)).toBeUndefined();
    }
    expect(ipv4ToInt({ ip: '0.0.0.0' })).toBe(0);
  });

  describe('ipv4ToInt', () => {
    it('should convert an IPv4 address to an integer', () => {
      expect(ipv4ToInt({ ip: '192.168.0.1' })).toBe(3232235521);
      expect(ipv4ToInt({ ip: '10.0.0.1' })).toBe(167772161);
      expect(ipv4ToInt({ ip: '255.255.255.255' })).toBe(4294967295);
    });
  });

  describe('isValidIpv4', () => {
    it('should return true for a valid IP address', () => {
      expect(isValidIpv4({ ip: '192.168.0.1' })).to.equal(true);
      expect(isValidIpv4({ ip: '10.0.0.1' })).to.equal(true);
    });

    it('should return false for an invalid IP address', () => {
      expect(isValidIpv4({ ip: '256.168.0.1' })).to.equal(false);
      expect(isValidIpv4({ ip: '192.168.0' })).to.equal(false);
      expect(isValidIpv4({ ip: '192.168.0.1.2' })).to.equal(false);
      expect(isValidIpv4({ ip: '192.168.0.1.' })).to.equal(false);
      expect(isValidIpv4({ ip: '.192.168.0.1' })).to.equal(false);
      expect(isValidIpv4({ ip: '192.168.0.a' })).to.equal(false);
    });

    it('should return false for crap as input', () => {
      expect(isValidIpv4({ ip: '' })).to.equal(false);
      expect(isValidIpv4({ ip: ' ' })).to.equal(false);
      expect(isValidIpv4({ ip: 'foo' })).to.equal(false);
      expect(isValidIpv4({ ip: '-1' })).to.equal(false);
      expect(isValidIpv4({ ip: '0' })).to.equal(false);
    });
  });
});
