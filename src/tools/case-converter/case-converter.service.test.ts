import { describe, expect, it } from 'vitest';
import { convertCase } from './case-converter.service';

describe('case converter', () => {
  it('keeps numbers attached to abbreviations and field names', () => {
    const result = convertCase('HTTPServer2 order_id64');
    expect(result.camelcase).toBe('httpServer2OrderId64');
    expect(result.snakecase).toBe('http_server2_order_id64');
    expect(result.constantcase).toBe('HTTP_SERVER2_ORDER_ID64');
  });

  it('retains non-Latin letters, combining accents and digits', () => {
    expect(convertCase('订单_v2 ID').camelcase).toBe('订单V2Id');
    expect(convertCase('Cafe\u0301 编号42').paramcase).toBe('cafe\u0301-编号42');
    expect(convertCase('🙂abc').mockingcase).toBe('🙂aBc');
  });

  it('clears all results and distinguishes literal punctuation from word breaks', () => {
    expect(Object.values(convertCase(''))).toEqual(Array(14).fill(''));
    expect(convertCase('---').uppercase).toBe('---');
    expect(convertCase('---').snakecase).toBe('');
  });
});
