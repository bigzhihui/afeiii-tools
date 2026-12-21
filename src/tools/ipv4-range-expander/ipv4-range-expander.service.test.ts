import { describe, expect, it } from 'vitest';
import { calculateCidr } from './ipv4-range-expander.service';

describe('ipv4RangeExpander', () => {
  it('reports the extra addresses in the smallest single block', () => {
    expect(calculateCidr({ startIp: '192.0.2.10', endIp: '192.0.2.20' })).toMatchObject({
      newCidr: '192.0.2.0/27', oldSize: 11, newSize: 32, extra: 21,
    });
  });

  it('handles an exact match at both ends of the IPv4 space', () => {
    expect(calculateCidr({ startIp: '0.0.0.0', endIp: '255.255.255.255' })).toMatchObject({
      newCidr: '0.0.0.0/0', newSize: 4294967296, extra: 0,
    });
    expect(calculateCidr({ startIp: '255.255.255.255', endIp: '255.255.255.255' })).toMatchObject({
      newCidr: '255.255.255.255/32', oldSize: 1, extra: 0,
    });
  });

  it('does not substitute zero for a missing or invalid endpoint', () => {
    expect(calculateCidr({ startIp: '', endIp: '192.0.2.20' })).toBeUndefined();
    expect(calculateCidr({ startIp: '0.0.0.0', endIp: '1.2' })).toBeUndefined();
  });

  describe('when there are two valid ipv4 addresses given', () => {
    it('should calculate valid cidr for given addresses', () => {
      const result = calculateCidr({ startIp: '192.168.1.1', endIp: '192.168.7.255' });

      expect(result).toBeDefined();
      expect(result?.oldSize).toEqual(1791);
      expect(result?.newSize).toEqual(2048);
      expect(result?.newStart).toEqual('192.168.0.0');
      expect(result?.newEnd).toEqual('192.168.7.255');
      expect(result?.newCidr).toEqual('192.168.0.0/21');
    });

    it('should calculate valid cidr for given addresses, where first octet is lower than 128', () => {
      const result = calculateCidr({ startIp: '10.0.0.1', endIp: '10.0.0.17' });

      expect(result).toBeDefined();
      expect(result?.oldSize).toEqual(17);
      expect(result?.newSize).toEqual(32);
      expect(result?.newStart).toEqual('10.0.0.0');
      expect(result?.newEnd).toEqual('10.0.0.31');
      expect(result?.newCidr).toEqual('10.0.0.0/27');
    });

    it('should return empty result for invalid input', () => {
      expect(calculateCidr({ startIp: '192.168.7.1', endIp: '192.168.6.255' })).not.toBeDefined();
    });
  });
});
