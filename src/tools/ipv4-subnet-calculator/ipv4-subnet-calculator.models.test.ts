import { describe, expect, it } from 'vitest';
import { canMove, hostCount, parseSubnet } from './ipv4-subnet-calculator.models';

describe('IPv4 subnets', () => {
  it('normalizes an address and a dotted mask to the same network', () => {
    const block = parseSubnet('192.0.2.133/26')!;
    expect(block.toString()).toBe('192.0.2.128/26');
    expect(parseSubnet('192.0.2.133/255.255.255.192')?.toString()).toBe(block.toString());
    expect([block.size, hostCount(block), block.first, block.last, block.broadcast]).toEqual([64, 62, '192.0.2.129', '192.0.2.190', '192.0.2.191']);
  });

  it('rejects partial input and invalid masks', () => {
    for (const value of ['1.2', '192.0.2.1/', '192.0.2.1/24foo', '192.0.2.1/12/8', '192.0.2.1/33', '192.0.2.1/255.0.255.0']) {
      expect(parseSubnet(value)).toBeUndefined();
    }
  });

  it('handles point-to-point links and single addresses without wrapping', () => {
    expect(hostCount(parseSubnet('192.0.2.1/31')!)).toBe(2);
    expect(hostCount(parseSubnet('192.0.2.1')!)).toBe(1);
    expect(canMove(parseSubnet('255.255.255.255')!, 1)).toBe(false);
    expect(canMove(parseSubnet('0.0.0.0/24')!, -1)).toBe(false);
    const all = parseSubnet('192.0.2.1/0.0.0.0')!;
    expect(all.size).toBe(4294967296);
    expect([canMove(all, -1), canMove(all, 1)]).toEqual([false, false]);
  });
});
