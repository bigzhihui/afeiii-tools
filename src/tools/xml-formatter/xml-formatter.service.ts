import xmlFormat, { type XMLFormatterOptions } from 'xml-formatter';
import { parseXml } from '@/utils/xml-conversion';

export function formatXml(rawXml: string, options?: XMLFormatterOptions): string {
  const xml = rawXml.trim();
  if (!xml) {
    return '';
  }
  // The formatter alone can silently close missing tags or accept unbound prefixes.
  const doc = parseXml(xml);
  // In compact mode xml-formatter trims multiline text inside descendants
  // even when the parent explicitly preserves whitespace.
  if (options?.collapseContent && xml.includes('xml:space')) {
    const elements = Array.from(doc.getElementsByTagName('*'));
    if (elements.some(el => el.getAttribute('xml:space') === 'preserve' && el.children.length && el.textContent?.includes('\n'))) {
      return xmlFormat(xml, { ...options, collapseContent: false });
    }
  }
  return xmlFormat(xml, options);
}
