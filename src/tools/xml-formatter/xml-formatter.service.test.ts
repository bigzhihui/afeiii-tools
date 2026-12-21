// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { formatXml } from './xml-formatter.service';

describe('xml-formatter service', () => {
  describe('formatXml', () => {
    it('converts XML into a human readable format', () => {
      const initString = '<hello><world>foo</world><world>bar</world></hello>';

      expect(formatXml(initString)).toMatchInlineSnapshot(`
        "<hello>
            <world>
                foo
            </world>
            <world>
                bar
            </world>
        </hello>"
      `);
    });

    it('rejects broken documents before the formatter can invent a closing tag', () => {
      for (const input of ['hello world', '<a><b></a>', '<a/><b/>', '<x:r/>', '<r>&</r>', '<!DOCTYPE a><a/>']) {
        expect(() => formatXml(input)).toThrow();
      }
      expect(formatXml('  ')).toBe('');
    });

    it('preserves whitespace inherited by a child element', () => {
      const xml = '<r xml:space="preserve"><p> hello\n  world </p></r>';
      expect(formatXml(xml, { collapseContent: true, lineSeparator: '\n' })).toBe(xml);
    });

    it('keeps entities, attributes and inline content in the default view', () => {
      const xml = '<p id="007">Tea <b>&amp;</b> Milk</p>';
      expect(formatXml(xml, { collapseContent: true })).toBe(xml);
    });
  });
});
