// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { jsonToXml, xmlToJson } from './xml-conversion';
import examples from '@/tool-examples.json';

describe('XML and JSON conversion', () => {
  it('escapes attributes and text in the order example', () => {
    const xml = jsonToXml(examples['json-to-xml'][0]);
    expect(xml).toBe('<order shop="A &amp; B"><item>tea</item><item>milk</item><note>2 &lt; 3</note></order>');
    expect(JSON.parse(xmlToJson(xml)).order._attributes.shop).toBe('A & B');
  });

  it('keeps repeated tags and numeric-looking text distinct', () => {
    const { route } = JSON.parse(xmlToJson(examples['xml-to-json'][0]));
    expect(route).toEqual({ _attributes: { id: '007' }, stop: [{ _text: 'North' }, { _text: 'West' }], express: { _text: 'false' } });
    expect(jsonToXml('{n:{id:9007199254740993,ok:false,count:0}}')).toBe('<n><id>9007199254740993</id><ok>false</ok><count>0</count></n>');
  });

  it('round trips literal entities, quotes and whitespace', () => {
    const item = { _attributes: { title: '"A & B" <x>\n\t' }, _text: 'A &amp; B <x>' };
    expect(JSON.parse(xmlToJson(jsonToXml(JSON.stringify({ item }))))).toEqual({ item });
  });

  it('preserves interleaved nodes, declarations and namespaces', () => {
    for (const xml of [
      '<p>Read <b>this</b> first.</p>',
      '<r><a/><b/><a/></r>',
      '<?xml version="1.0"?><r xmlns:x="urn:demo"><x:a id="1"/><!--note--><![CDATA[2 < 3]]></r>',
      '<r><constructor/><__proto__/></r>',
      '<parsererror>custom field</parsererror>',
      '<r><![CDATA[<!DOCTYPE html>]]></r>',
    ]) {
      expect(jsonToXml(xmlToJson(xml))).toBe(xml);
    }
  });

  it('keeps horizontal gaps between tags without converting indentation to text', () => {
    for (const xml of ['<p><b>New</b> <b>York</b></p>', '<p><i>A</i>  <b>B</b></p>']) {
      expect(jsonToXml(xmlToJson(xml))).toBe(xml);
    }
    expect(JSON.parse(xmlToJson('<r>\n  <a/>\n  <a/>\n</r>'))).toEqual({ r: { a: [{}, {}] } });
  });

  it('rejects invalid documents and ambiguous mappings', () => {
    for (const xml of ['<a/><b/>', '<a>', '<x:a/>', '<!DOCTYPE a><a/>', '<_text/>', 'text']) {
      expect(() => xmlToJson(xml)).toThrow();
    }
    for (const json of ['{}', '[]', '{a:1,b:2}', '{"bad key":1}', '{a:{_attributes:{x:null}}}', '{a:{b:[]}}']) {
      expect(() => jsonToXml(json)).toThrow();
    }
  });
});
