import { describe, expect, it } from 'vitest';
import { matchRegex, numberedPattern } from './regex-tester.service';

const regexesData = [
  {
    regex: '',
    text: '',
    flags: '',
    result: [],
  },
  {
    regex: '.*',
    text: '',
    flags: '',
    result: [],
  },
  {
    regex: '',
    text: 'aaa',
    flags: '',
    result: [],
  },
  {
    regex: 'a',
    text: 'baaa',
    flags: '',
    result: [
      {
        captures: [],
        groups: [],
        index: 1,
        value: 'a',
      },
    ],
  },
  {
    regex: '(.)(?<g>r)',
    text: 'azertyr',
    flags: 'g',
    result: [
      {
        captures: [
          {
            end: 3,
            name: '1',
            start: 2,
            value: 'e',
          },
          {
            end: 4,
            name: '2',
            start: 3,
            value: 'r',
          },
        ],
        groups: [
          {
            end: 4,
            name: 'g',
            start: 3,
            value: 'r',
          },
        ],
        index: 2,
        value: 'er',
      },
      {
        captures: [
          {
            end: 6,
            name: '1',
            start: 5,
            value: 'y',
          },
          {
            end: 7,
            name: '2',
            start: 6,
            value: 'r',
          },
        ],
        groups: [
          {
            end: 7,
            name: 'g',
            start: 6,
            value: 'r',
          },
        ],
        index: 5,
        value: 'yr',
      },
    ],
  },
];

describe('regex-tester', () => {
  it('keeps both matches when a named group is optional', () => {
    const matches = matchRegex('ORD-(?<id>\\d+)(?<region>-CN)?', 'ORD-42 ORD-17-CN', 'g');
    expect(matches.map(m => m.index)).toEqual([0, 7]);
    expect(matches[0].groups).toEqual([{ name: 'id', value: '42', start: 4, end: 6 }]);
    expect(matches[1].captures[1]).toEqual({ name: '2', value: '-CN', start: 13, end: 16 });
  });

  it('advances past zero-width matches by code point and respects flags', () => {
    expect(matchRegex('(?=.)', '😀b', 'gu').map(m => m.index)).toEqual([0, 2]);
    expect(matchRegex('(?=.)', 'ab', '')).toHaveLength(1);
    expect(matchRegex('(?=.)', 'abc', 'g', 2)).toHaveLength(2);
    expect(matchRegex('a*', 'ba', 'g').map(m => m.value)).toEqual(['', 'a', '']);
  });

  it('adapts named captures for the diagram without rewriting assertions or literal text', () => {
    expect(numberedPattern('ORD-(?<id>\\d+)(-CN)?')).toBe('ORD-(\\d+)(-CN)?');
    const untouched = '(?<=a)b(?<!c)\\(?<literal>[(?<set>]';
    expect(numberedPattern(untouched)).toBe(untouched);
  });

  for (const reg of regexesData) {
    const { regex, text, flags, result: expected_result } = reg;
    it(`Should matchRegex("${regex}","${text}","${flags}") return correct result`, async () => {
      const result = matchRegex(regex, text, `${flags}d`);

      expect(result).to.deep.equal(expected_result);
    });
  }
});
