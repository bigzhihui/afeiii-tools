import { ConversionError } from './conversion-error';
import { parseJson } from './json-integers';

type Fields = Record<string, unknown>;
const reserved = new Set(['_attributes', '_text', '_cdata', '_comment', '_instruction', '_declaration', '_children']);

export function parseXml(input: string) {
  if (/<!DOCTYPE\s/.test(input.replace(/<!--[\s\S]*?-->|<!\[CDATA\[[\s\S]*?\]\]>|<\?[\s\S]*?\?>/g, ''))) {
    throw new ConversionError('doctype');
  }
  const doc = new DOMParser().parseFromString(input, 'application/xml');
  // Chromium can insert an XHTML error inside a partially parsed document.
  // Firefox and jsdom use a dedicated namespace, often at the root.
  if (!doc.documentElement
    || doc.getElementsByTagNameNS('http://www.w3.org/1999/xhtml', 'parsererror').length
    || doc.getElementsByTagNameNS('http://www.mozilla.org/newlayout/xml/parsererror.xml', 'parsererror').length) {
    throw new ConversionError('xmlSyntax');
  }
  return doc;
}

// Keep the compact mapping for adjacent repeats. A list is needed for A,B,A
// and mixed text, where grouping by key would change the order.
function readChildren(parent: Document | Element): Fields {
  const result: Fields = Object.create(null);
  if (parent instanceof Element && parent.attributes.length) {
    result._attributes = Object.fromEntries(Array.from(parent.attributes, a => [a.name, a.value]));
  }
  const parts: [string, unknown][] = [];
  const preserve = !parent.children.length
    || (parent instanceof Element && parent.closest('[xml\\:space]')?.getAttribute('xml:space') === 'preserve')
    || Array.from(parent.childNodes).some(node => node.nodeType === Node.TEXT_NODE && node.textContent?.trim());
  for (const node of Array.from(parent.childNodes)) {
    if (node instanceof Element) {
      if (reserved.has(node.tagName)) {
        throw new ConversionError('reserved', node.tagName);
      }
      parts.push([node.tagName, readChildren(node)]);
    }
    else if (node.nodeType === Node.CDATA_SECTION_NODE) {
      parts.push(['_cdata', node.nodeValue]);
    }
    else if (node instanceof Comment) {
      parts.push(['_comment', node.data]);
    }
    else if (node instanceof ProcessingInstruction) {
      parts.push(['_instruction', { [node.target]: node.data }]);
    }
    else if (node instanceof Text) {
      // Keep spaces between inline elements, but skip indentation on separate lines.
      const inlineGap = node.previousSibling && node.nextSibling && !/[\r\n]/.test(node.data);
      if (preserve || inlineGap) {
        parts.push(['_text', node.data]);
      }
    }
  }

  const grouped: Fields = Object.create(null);
  let previous = '';
  for (const [key, value] of parts) {
    if (!(key in grouped)) {
      grouped[key] = value;
    }
    else if (key === previous) {
      const items = grouped[key];
      if (Array.isArray(items)) {
        items.push(value);
      }
      else {
        grouped[key] = [items, value];
      }
    }
    else {
      result._children = parts.map(([name, item]) => ({ [name]: item }));
      return result;
    }
    previous = key;
  }
  return Object.assign(result, grouped);
}

export function xmlToJson(input: string) {
  const doc = parseXml(input);
  const result: Fields = {};
  // DOMParser validates the declaration, but does not expose it as a child.
  const declaration = input.match(/^\uFEFF?<\?xml\s+(.+?)\?>/s);
  if (declaration) {
    const pairs = declaration[1].matchAll(/(\w+)\s*=\s*["']([^"']+)["']/g);
    result._declaration = { _attributes: Object.fromEntries(Array.from(pairs, m => [m[1], m[2]])) };
  }
  return JSON.stringify({ ...result, ...readChildren(doc) }, null, 2);
}

function fields(value: unknown): Fields {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new ConversionError('xmlShape');
  }
  return value as Fields;
}

function text(value: unknown) {
  if (typeof value === 'object' || (typeof value === 'number' && !Number.isFinite(value))) {
    throw new ConversionError('xmlShape');
  }
  return String(value);
}

function setAttributes(element: Element, value: unknown) {
  if (value !== undefined) {
    for (const [key, item] of Object.entries(fields(value))) {
      element.setAttribute(key, text(item));
    }
  }
}

function writeChildren(doc: XMLDocument, parent: Document | Element, data: Fields) {
  for (const [name, value] of Object.entries(data)) {
    if (name === '_attributes' && parent instanceof Element) {
      setAttributes(parent, value);
      continue;
    }
    const items = Array.isArray(value) ? value : [value];
    if (!items.length || items.some(Array.isArray)) {
      throw new ConversionError('xmlShape');
    }
    for (const item of items) {
      switch (name) {
        case '_children':
          writeChildren(doc, parent, fields(item));
          break;
        case '_text':
          parent.appendChild(doc.createTextNode(text(item)));
          break;
        case '_cdata':
          parent.appendChild(doc.createCDATASection(text(item)));
          break;
        case '_comment':
          parent.appendChild(doc.createComment(text(item)));
          break;
        case '_instruction':
          for (const [target, body] of Object.entries(fields(item))) {
            parent.appendChild(doc.createProcessingInstruction(target, text(body)));
          }
          break;
        case '_attributes':
        case '_declaration':
          throw new ConversionError('xmlShape');
        default: {
          const node = doc.createElement(name);
          parent.appendChild(node);
          if (item !== null && typeof item === 'object') {
            writeChildren(doc, node, fields(item));
          }
          else if (item !== null) {
            node.textContent = text(item);
          }
        }
      }
    }
  }
}

export function jsonToXml(input: string) {
  const { _declaration, ...data } = fields(parseJson(input));
  const doc = document.implementation.createDocument(null, '');
  const serializer = new XMLSerializer();
  let declaration = '';
  if (_declaration !== undefined) {
    const element = doc.createElement('xml');
    setAttributes(element, fields(_declaration)._attributes);
    declaration = serializer.serializeToString(element).replace(/^</, '<?').replace(/\/>$/, '?>');
  }
  writeChildren(doc, doc, data);
  const xml = declaration + serializer.serializeToString(doc);
  // Also catch unbound namespace prefixes and characters forbidden by XML.
  parseXml(xml);
  return xml;
}
