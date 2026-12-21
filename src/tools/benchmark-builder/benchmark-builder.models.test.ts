import { describe, expect, it } from 'vitest';
import { arrayToMarkdownTable, summarize } from './benchmark-builder.models';

describe('benchmark groups', () => {
  it('ignores blank samples but keeps zero and uses population variance', () => {
    expect(summarize([null, 5, 10])).toEqual({ size: 2, mean: 7.5, variance: 6.25 });
    expect(summarize([0])).toEqual({ size: 1, mean: 0, variance: 0 });
  });
  it('excludes incomplete or invalid timings', () => {
    for (const data of [[], [null], [-1, 3], [Number.NaN], [Number.POSITIVE_INFINITY], [0, 1e200]]) {
      expect(summarize(data)).toBeUndefined();
    }
  });
  it('keeps pipes in a single cell', () => {
    expect(arrayToMarkdownTable({ data: [{ name: 'A|B' }] })).toContain('| A\\|B |');
  });
});
